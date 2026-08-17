import { Recipe } from "../models/recipe.model.js";

export const getAllRecipes = async ({ search, cuisine, difficulty, page = 1, limit = 10 }) => {
  const query = { public: true };
  if (search) {
    query.$text = { $search: search };
  }
  if (cuisine) query.cuisine = cuisine;
  if (difficulty) query.difficulty = difficulty;

  const skip = (page - 1) * limit;
  const [recipes, total] = await Promise.all([
    Recipe.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Recipe.countDocuments(query),
  ]);

  return { recipes, total, page: Number(page), pages: Math.ceil(total / limit) };
};

export const getRecipeById = async (id) => {
  return await Recipe.findById(id).populate("author", "fullName username avatar");
};

export const createRecipe = async (recipeData, authorId) => {
  return await Recipe.create({ ...recipeData, author: authorId });
};

export const updateRecipe = async (id, updateData, userId) => {
  return await Recipe.findOneAndUpdate({ _id: id, author: userId }, updateData, { new: true });
};

export const deleteRecipe = async (id, userId) => {
  return await Recipe.findOneAndDelete({ _id: id, author: userId });
};
