import { customAlphabet } from "nanoid";

const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
const nano = customAlphabet(alphabet, 8);

export function generateSlug() {
  return nano();
}
