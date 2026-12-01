import chocolateCroissantImg from '../assets/chocolate-croissant.jpg';
import freshCreamCakeImg from '../assets/fresh-cream-cake.jpg';
import breadBundleImg from '../assets/bread-bundle.jpg';
import hyderabadiBiryaniImg from '../assets/hyderabadi-biryani.jpg';
import riceMealComboImg from '../assets/rice-meal-combo.jpg';
import gourmetBurgerImg from '../assets/gourmet-burger.jpg';
import margheritaPizzaImg from '../assets/margherita-pizza.jpg';
import blueberryMuffinsImg from '../assets/blueberry-muffins.jpg';
import assortedSweetsImg from '../assets/assorted-sweets.jpg';

export const PRODUCT_IMAGE_PRESETS = [
  { id: 'croissant', label: 'Bakery Pastries / Croissants', src: chocolateCroissantImg },
  { id: 'cake', label: 'Fresh Cream Cake', src: freshCreamCakeImg },
  { id: 'bread', label: 'Artisan Bread Bundle', src: breadBundleImg },
  { id: 'biryani', label: 'Biryani / Rice Dish', src: hyderabadiBiryaniImg },
  { id: 'meal', label: 'Homestyle Meal Box', src: riceMealComboImg },
  { id: 'burger', label: 'Burger & Fries Combo', src: gourmetBurgerImg },
  { id: 'pizza', label: 'Wood-Fired Pizza', src: margheritaPizzaImg },
  { id: 'muffins', label: 'Café Muffins & Snacks', src: blueberryMuffinsImg },
  { id: 'sweets', label: 'Assorted Sweets & Desserts', src: assortedSweetsImg },
];

export function resolveProductImage(imageKeyOrUrl) {
  if (!imageKeyOrUrl) return chocolateCroissantImg;
  const preset = PRODUCT_IMAGE_PRESETS.find((p) => p.id === imageKeyOrUrl);
  return preset ? preset.src : imageKeyOrUrl;
}
