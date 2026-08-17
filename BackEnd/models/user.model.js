import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,  
        },
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            minlength: [3],
            index: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            index: true,
        },
        password: {
            type: String,
            required: true,
            trim: true,
        },
        dietaryPreferences: {
            type: [String],
            default: [],
        },
        allergies: {
            type: [String],
            default: [],
        },
        cuisinePreferences: {
            type: [String],
            default: [],
        },
        skillLevel: {
            type: String,
            enum: ['beginner', 'intermediate', 'advanced'],
            default: 'beginner',
        },  
        avatar: {
            type: String,
            default: "",
        },
        streak: {
            type: Number,
            default: 12,
        },
        xp: {
            type: Number,
            default: 4500,
        },
        level: {
            type: Number,
            default: 12,
        },
        refreshToken: {
            type: String,
            trim: true,
        },
    }, 
    {
        timestamps: true,
    }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
            fullName: this.fullName,
        },
        process.env.ACCESS_TOKEN_SECRET || "cookverse_access_token_secret_key_99482",
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "1d" }
    );
};

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id,
        },
        process.env.REFRESH_TOKEN_SECRET || "cookverse_refresh_token_secret_key_88392",
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "10d" }
    );
};

const User = mongoose.model('User', userSchema);

export { User };
export default User;
