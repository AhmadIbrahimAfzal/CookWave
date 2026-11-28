import { Recipe } from '../types/recipe';

/**
 * Curated offline seed recipes used in Guest Mode and as local fallback
 * before syncing recipes from the Node.js + Supabase backend.
 */
export const SEED_RECIPES: Recipe[] = [
  {
    id: 'sponge-cake',
    title: 'Classic Victoria Sponge Cake',
    category: 'Baking',
    summary: 'A light, golden sponge layered with strawberry jam and whipped cream. Perfect for Amara’s baking session.',
    prepTimeMinutes: 20,
    cookTimeMinutes: 25,
    servings: 8,
    difficulty: 'Medium',
    tags: ['Baking', 'Dessert', 'Crowd Pleaser'],
    ingredients: [
      { id: 'sc-1', name: 'Unsalted Butter', amount: 200, unit: 'g', notes: 'softened at room temperature' },
      { id: 'sc-2', name: 'Granulated Sugar', amount: 200, unit: 'g' },
      { id: 'sc-3', name: 'Eggs', amount: 4, unit: 'item', notes: 'beaten' },
      { id: 'sc-4', name: 'Self-Raising Flour', amount: 200, unit: 'g', notes: 'sifted' },
      { id: 'sc-5', name: 'Baking Powder', amount: 1, unit: 'tsp' },
      { id: 'sc-6', name: 'Milk', amount: 2, unit: 'tbsp' },
      { id: 'sc-7', name: 'Strawberry Jam', amount: 100, unit: 'g' },
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Preheat your oven to 190°C (375°F). Grease and line two 20cm (8-inch) round sandwich cake tins.',
        highlightedIngredients: ['Unsalted Butter'],
        estimatedMinutes: 5,
      },
      {
        stepNumber: 2,
        instruction: 'In a large mixing bowl, beat 200g softened butter and 200g granulated sugar together until pale, fluffy, and creamy.',
        highlightedIngredients: ['Unsalted Butter', 'Granulated Sugar'],
        estimatedMinutes: 4,
      },
      {
        stepNumber: 3,
        instruction: 'Gradually add the 4 beaten eggs, one at a time, mixing well between additions to prevent curdling.',
        highlightedIngredients: ['Eggs'],
        estimatedMinutes: 3,
      },
      {
        stepNumber: 4,
        instruction: 'Gently fold in 200g self-raising flour and 1 tsp baking powder with a metal spoon. Add 2 tbsp milk until batter drops easily.',
        highlightedIngredients: ['Self-Raising Flour', 'Baking Powder', 'Milk'],
        warningNote: 'Do not overmix or the cake will be dense.',
        estimatedMinutes: 3,
      },
      {
        stepNumber: 5,
        instruction: 'Divide the batter evenly between the two lined tins and smooth the surfaces with a spatula.',
        estimatedMinutes: 2,
      },
      {
        stepNumber: 6,
        instruction: 'Bake in the center of the preheated oven for 20 to 25 minutes until golden brown and springy to the touch.',
        timerPrompt: {
          id: 'timer-bake-sponge',
          label: 'Bake sponge',
          durationSeconds: 1500, // 25 mins
          autoPrompt: true,
        },
        estimatedMinutes: 25,
      },
      {
        stepNumber: 7,
        instruction: 'Cool in tins for 5 minutes, then turn out onto a wire cooling rack to cool completely before filling with jam.',
        timerPrompt: {
          id: 'timer-cool-sponge',
          label: 'Cool sponge',
          durationSeconds: 300, // 5 mins
        },
        highlightedIngredients: ['Strawberry Jam'],
        estimatedMinutes: 5,
      },
    ],
  },
  {
    id: 'garlic-butter-pasta',
    title: 'One-Pot Garlic Butter Pasta',
    category: 'Quick Dinners',
    summary: 'Velvety al-dente spaghetti tossed in emulsified garlic butter and cracked black pepper.',
    prepTimeMinutes: 10,
    cookTimeMinutes: 12,
    servings: 4,
    difficulty: 'Easy',
    tags: ['Quick Dinners', 'Pasta', 'Weeknight'],
    ingredients: [
      { id: 'gbp-1', name: 'Spaghetti', amount: 350, unit: 'g' },
      { id: 'gbp-2', name: 'Garlic', amount: 6, unit: 'item', notes: 'thinly sliced' },
      { id: 'gbp-3', name: 'Unsalted Butter', amount: 60, unit: 'g' },
      { id: 'gbp-4', name: 'Olive Oil', amount: 2, unit: 'tbsp' },
      { id: 'gbp-5', name: 'Parmesan Cheese', amount: 50, unit: 'g', notes: 'freshly grated' },
      { id: 'gbp-6', name: 'Salt', amount: 1, unit: 'tbsp', notes: 'for boiling water' },
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Bring a large pot of water to a rolling boil and season generously with 1 tablespoon of salt.',
        highlightedIngredients: ['Salt'],
        estimatedMinutes: 6,
      },
      {
        stepNumber: 2,
        instruction: 'Add 350g spaghetti to boiling water and cook for 9 to 10 minutes until perfectly al dente.',
        highlightedIngredients: ['Spaghetti'],
        timerPrompt: {
          id: 'timer-pasta-boil',
          label: 'Boil pasta',
          durationSeconds: 570, // 9.5 mins
          autoPrompt: true,
        },
        estimatedMinutes: 10,
      },
      {
        stepNumber: 3,
        instruction: 'While pasta boils, heat 2 tbsp olive oil and 60g butter in a wide skillet over medium heat. Sauté sliced garlic until fragrant and light golden.',
        highlightedIngredients: ['Olive Oil', 'Unsalted Butter', 'Garlic'],
        warningNote: 'Watch closely so garlic does not burn.',
        estimatedMinutes: 3,
      },
      {
        stepNumber: 4,
        instruction: 'Reserve half a cup of starchy pasta water, then drain pasta. Toss pasta directly into the garlic butter skillet.',
        estimatedMinutes: 2,
      },
      {
        stepNumber: 5,
        instruction: 'Vigorously toss with grated parmesan and splashes of pasta water to create a glossy emulsion. Serve immediately.',
        highlightedIngredients: ['Parmesan Cheese'],
        estimatedMinutes: 2,
      },
    ],
  },
  {
    id: 'chicken-karahi',
    title: 'Authentic Dhaba Chicken Karahi',
    category: 'Stove-top',
    summary: 'Aromatic, spiced Pakistani chicken cooked on high heat with fresh tomatoes, ginger, and green chilies.',
    prepTimeMinutes: 15,
    cookTimeMinutes: 25,
    servings: 4,
    difficulty: 'Medium',
    tags: ['Stove-top', 'Traditional', 'Spicy'],
    ingredients: [
      { id: 'ck-1', name: 'Bone-in Chicken', amount: 750, unit: 'g', notes: 'curry cut' },
      { id: 'ck-2', name: 'Tomatoes', amount: 500, unit: 'g', notes: 'halved' },
      { id: 'ck-3', name: 'Cooking Oil', amount: 80, unit: 'ml' },
      { id: 'ck-4', name: 'Ginger Paste', amount: 1, unit: 'tbsp' },
      { id: 'ck-5', name: 'Garlic Paste', amount: 1, unit: 'tbsp' },
      { id: 'ck-6', name: 'Crushed Black Pepper', amount: 1, unit: 'tsp' },
      { id: 'ck-7', name: 'Julienned Fresh Ginger', amount: 2, unit: 'tbsp' },
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'Heat 80ml oil in a heavy-bottomed wok or karahi on high heat. Add chicken and fry for 5 minutes until sealed and slightly golden.',
        highlightedIngredients: ['Cooking Oil', 'Bone-in Chicken'],
        timerPrompt: {
          id: 'timer-sear-chicken',
          label: 'Sear chicken',
          durationSeconds: 300,
        },
        estimatedMinutes: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Add 1 tbsp ginger paste, 1 tbsp garlic paste, and 1 tsp salt. Sauté for 2 minutes until raw aroma dissipates.',
        highlightedIngredients: ['Ginger Paste', 'Garlic Paste'],
        estimatedMinutes: 2,
      },
      {
        stepNumber: 3,
        instruction: 'Place halved tomatoes skin-side up over the chicken. Cover with a lid and cook on medium-low for 10 minutes until skins loosen.',
        highlightedIngredients: ['Tomatoes'],
        timerPrompt: {
          id: 'timer-steam-tomatoes',
          label: 'Steam tomatoes',
          durationSeconds: 600,
          autoPrompt: true,
        },
        estimatedMinutes: 10,
      },
      {
        stepNumber: 4,
        instruction: 'Remove lid, peel off tomato skins with tongs, and mash the pulp into the gravy using a flat spatula.',
        estimatedMinutes: 3,
      },
      {
        stepNumber: 5,
        instruction: 'Bhunai (high flame reduction): Fry briskly on high flame for 6 to 8 minutes until oil separates from the luscious masala.',
        highlightedIngredients: ['Crushed Black Pepper'],
        timerPrompt: {
          id: 'timer-bhunai',
          label: 'Bhunai masala',
          durationSeconds: 420,
        },
        estimatedMinutes: 7,
      },
      {
        stepNumber: 6,
        instruction: 'Finish with crushed black pepper, julienned fresh ginger, and slit green chilies. Serve with piping hot naan.',
        highlightedIngredients: ['Julienned Fresh Ginger'],
        estimatedMinutes: 2,
      },
    ],
  },
  {
    id: 'cardamom-chai',
    title: 'Velvety Cardamom Karak Chai',
    category: 'Beverages & Desserts',
    summary: 'Rich, comforting slow-simmered milk tea infused with crushed cardamom pods and loose black tea.',
    prepTimeMinutes: 3,
    cookTimeMinutes: 10,
    servings: 2,
    difficulty: 'Easy',
    tags: ['Beverages', 'Warm', 'Comfort'],
    ingredients: [
      { id: 'cc-1', name: 'Water', amount: 250, unit: 'ml' },
      { id: 'cc-2', name: 'Whole Milk', amount: 250, unit: 'ml' },
      { id: 'cc-3', name: 'Black Tea Leaves', amount: 2, unit: 'tbsp' },
      { id: 'cc-4', name: 'Green Cardamom', amount: 3, unit: 'item', notes: 'lightly cracked' },
      { id: 'cc-5', name: 'Granulated Sugar', amount: 2, unit: 'tsp' },
    ],
    steps: [
      {
        stepNumber: 1,
        instruction: 'In a saucepan, bring 250ml water and 3 cracked cardamom pods to a rolling boil to extract their aromatic oils.',
        highlightedIngredients: ['Water', 'Green Cardamom'],
        estimatedMinutes: 3,
      },
      {
        stepNumber: 2,
        instruction: 'Add 2 tbsp strong black tea leaves and 2 tsp sugar. Simmer on medium-low for 3 minutes until a deep amber decoction forms.',
        highlightedIngredients: ['Black Tea Leaves', 'Granulated Sugar'],
        timerPrompt: {
          id: 'timer-steep-tea',
          label: 'Steep tea leaves',
          durationSeconds: 180,
          autoPrompt: true,
        },
        estimatedMinutes: 3,
      },
      {
        stepNumber: 3,
        instruction: 'Pour in 250ml whole milk. Bring the chai to a high boil, aerating with a ladle by scooping and pouring back repeatedly.',
        highlightedIngredients: ['Whole Milk'],
        warningNote: 'Stay close to prevent milk bubbling over!',
        estimatedMinutes: 3,
      },
      {
        stepNumber: 4,
        instruction: 'Lower heat and simmer gently for 2 more minutes until creamy and deep caramel colored. Strain into mugs.',
        timerPrompt: {
          id: 'timer-simmer-chai',
          label: 'Simmer chai',
          durationSeconds: 120,
        },
        estimatedMinutes: 2,
      },
    ],
  },
];
