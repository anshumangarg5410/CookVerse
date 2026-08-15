import axios from "axios";
import { BACKEND_URL } from "../constants";

export const notifyMe = async (email) => {
  const response = await axios.post(`${BACKEND_URL}/api/v1/email/send`, {
    to: email,
  });

  return response.data;
};

export const verifyEmail = async (email) => {
  const response = await axios.post(`${BACKEND_URL}/api/v1/email/verify`, {
    email,
  });

  return response.data;
};

