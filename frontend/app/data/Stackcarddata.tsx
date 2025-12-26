import { StaticImageData } from "next/image";
import a1 from "@/public/images/1.webp";
import a2 from "@/public/images/ali.jpg";
import a3 from "@/public/images/2.jpg";
import a4 from "@/public/images/3.jpg";

export interface Profile {
  id: number;
  name: string;
  age: number;
  location: string;
  bio: string;
  image: StaticImageData;
}

export const profiles: Profile[] = [
  {
    id: 1,
    name: "Aaliyah",
    age: 25,
    location: "Nairobi, Kenya",
    bio: "Adventurous soul who loves travel, food, and good vibes 🌍",
    image: a3,
  },
  {
    id: 2,
    name: "Ali",
    age: 27,
    location: "Mombasa, Kenya",
    bio: "Beach lover 🏖️ | Musician | Always chasing sunsets 🌅",
    image: a2,
  },
  {
    id: 3,
    name: "Zainab",
    age: 23,
    location: "Kisumu, Kenya",
    bio: "Dreamer 🌸 | Student | Love deep conversations & chai ☕",
    image: a4,
  },
  {
    id: 4,
    name: "Brian",
    age: 29,
    location: "Eldoret, Kenya",
    bio: "Lover of nature 🌿, morning runs, and deep talks 🌙",
    image: a1,
  },
];
