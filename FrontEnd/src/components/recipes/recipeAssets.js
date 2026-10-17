import pastaCard from "../../assets/recipes/recipe-pasta-card.png";
import paneerCard from "../../assets/recipes/recipe-paneer-card.png";
import pancakesCard from "../../assets/recipes/recipe-pancakes-card.png";
import quinoaCard from "../../assets/recipes/recipe-quinoa-card.png";
import choleCard from "../../assets/recipes/recipe-chole-card.png";
import avocadoCard from "../../assets/recipes/recipe-avocado-card.png";
import potCard from "../../assets/recipes/recipe-pot.png";

import dishPasta from "../../assets/recipes/dish-pasta.png";
import dishPaneer from "../../assets/recipes/dish-paneer.png";
import dishPancakes from "../../assets/recipes/dish-pancakes.png";
import dishQuinoa from "../../assets/recipes/dish-quinoa.png";
import dishChole from "../../assets/recipes/dish-chole.png";
import dishAvocado from "../../assets/recipes/dish-avocado.png";

import addRecipeChef from "../../assets/recipes/add-recipe-chef.png";
import headerChefLight from "../../assets/recipes/header-chef-light.png";
import headerChefDark from "../../assets/recipes/header-chef-dark.png";
import emptyRecipesImg from "../../assets/recipes/empty-recipes.png";
import recipesChefImg from "../../assets/recipes/recipes-chef.png";
import savedRecipesChefImg from "../../assets/recipes/saved-recipes-chef.png";

export const PRESET_RECIPE_IMAGES = [
  { id: "pasta_creamy", label: "Creamy Pasta", src: "/assets/my-recipes/dish_creamy_pasta.png", dishSrc: "/assets/my-recipes/dish_creamy_pasta.png" },
  { id: "pancakes_veggie", label: "Pancakes", src: "/assets/my-recipes/dish_vegetable_pancakes.png", dishSrc: "/assets/my-recipes/dish_vegetable_pancakes.png" },
  { id: "paneer_stirfry", label: "Paneer Stir Fry", src: "/assets/my-recipes/dish_paneer_stirfry.png", dishSrc: "/assets/my-recipes/dish_paneer_stirfry.png" },
  { id: "quinoa_salad", label: "Quinoa Salad", src: "/assets/my-recipes/dish_quinoa_salad.png", dishSrc: "/assets/my-recipes/dish_quinoa_salad.png" },
  { id: "masala_oats", label: "Masala Oats", src: "/assets/my-recipes/dish_masala_oats.png", dishSrc: "/assets/my-recipes/dish_masala_oats.png" },
  { id: "smoothie_chocolate", label: "Smoothie", src: "/assets/my-recipes/dish_chocolate_smoothie.png", dishSrc: "/assets/my-recipes/dish_chocolate_smoothie.png" },
  { id: "pasta", label: "Classic Pasta", src: pastaCard, dishSrc: dishPasta },
  { id: "paneer", label: "Paneer Dish", src: paneerCard, dishSrc: dishPaneer },
  { id: "pancakes", label: "Sweet Pancakes", src: pancakesCard, dishSrc: dishPancakes },
  { id: "quinoa", label: "Quinoa Bowl", src: quinoaCard, dishSrc: dishQuinoa },
  { id: "chole", label: "Chole", src: choleCard, dishSrc: dishChole },
  { id: "avocado", label: "Avocado Toast", src: avocadoCard, dishSrc: dishAvocado },
  { id: "pot", label: "Chef Pot", src: potCard, dishSrc: potCard },
];

export const RECIPE_ARTWORKS = {
  addRecipeChef,
  headerChefLight,
  headerChefDark,
  emptyRecipes: emptyRecipesImg,
  recipesChef: recipesChefImg,
  savedRecipesChef: savedRecipesChefImg,
};

export function getRecipeImage(recipe) {
  if (!recipe) return dishPasta;
  if (recipe.imageUrl && typeof recipe.imageUrl === "string" && (recipe.imageUrl.startsWith("http") || recipe.imageUrl.startsWith("data:"))) {
    return recipe.imageUrl;
  }
  if (recipe.image && typeof recipe.image === "string" && (recipe.image.startsWith("http") || recipe.image.startsWith("data:"))) {
    return recipe.image;
  }
  // If recipe has an imageId matching a preset
  const preset = PRESET_RECIPE_IMAGES.find(
    (p) => p.id === recipe.imageId || p.id === recipe.presetImageId
  );
  if (preset) return preset.src;

  // Check if title or category hints
  const title = (recipe.title || "").toLowerCase();
  if (title.includes("pasta")) return pastaCard;
  if (title.includes("paneer")) return paneerCard;
  if (title.includes("pancake")) return pancakesCard;
  if (title.includes("quinoa") || title.includes("salad")) return quinoaCard;
  if (title.includes("chole") || title.includes("curry")) return choleCard;
  if (title.includes("avocado") || title.includes("toast")) return avocadoCard;

  return recipe.imageUrl || recipe.image || dishPasta;
}
