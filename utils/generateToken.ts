import jwt from "jsonwebtoken";

interface TokenPayload {
  id: string;
  role: string;
}

const generateToken = (payload: TokenPayload): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing in .env");
  }

  return jwt.sign(payload, secret, {
    expiresIn: "7d",
  });
};

export default generateToken;