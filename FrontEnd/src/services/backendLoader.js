import axios from "axios"
import { BACKEND_URL } from "../constants"

export const loadBackend = async (email) => {
    const response = await axios.post(
        `${BACKEND_URL}/api/v1/backend/loadBackend`,
    )


    return response.data
}

