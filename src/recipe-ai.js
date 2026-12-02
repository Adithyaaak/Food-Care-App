
import { supabase } from './supabase.js';

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function renderAIRecipes(recipes) {
  const grid = document.getElementById('recipeGrid');
  const count = document.getElementById('recipeCount');

  count.textContent = `${recipes.length} AI ideas`;

  grid.innerHTML = recipes.map((recipe, index) => {
    const nutrition = recipe.nutrition || {};
    const ingredients = Array.isArray(recipe.ingredients)
      ? recipe.ingredients : [];
    const steps = Array.isArray(recipe.steps) ? recipe.steps : [];

    return `
      <article class="card recipe-card">
        <div class="recipe-body">
          <span class="pill">AI recipe</span>
          <h3 style="margin-top:10px">${escapeHTML(recipe.name)}</h3>
          <p class="muted">${escapeHTML(recipe.description)}</p>

          <div class="recipe-meta">
            <span>${escapeHTML(recipe.prepTime || 0)} min prep</span>
            <span>${escapeHTML(recipe.cookTime || 0)} min cook</span>
          </div>

          <div class="recipe-meta" style="margin-top:12px">
            <span>${Math.round(Number(nutrition.calories) || 0)} kcal</span>
            <span>${Math.round(Number(nutrition.protein) || 0)}g protein</span>
          </div>

          <div style="margin-top:14px">
            <b style="font-size:12px">Ingredients</b>
            <ul style="font-size:12px;line-height:1.8;padding-left:18px">
              ${ingredients.map(item => `
                <li>${escapeHTML(item.quantity)} ${escapeHTML(item.name)}
                ${item.available === false ? '<span class="muted">(additional)</span>' : ''}</li>
              `).join('')}
            </ul>
          </div>

          <details style="margin-top:12px">
            <summary style="cursor:pointer;color:var(--deep);font-weight:700;font-size:13px">
              View cooking instructions
            </summary>
            <ol style="font-size:12px;line-height:1.8;padding-left:20px">
              ${steps.map(step => `<li>${escapeHTML(step)}</li>`).join('')}
            </ol>
            ${recipe.tips ? `<p class="smallnote">Tip: ${escapeHTML(recipe.tips)}</p>` : ''}
          </details>

          <p class="smallnote" style="margin-top:12px">
            Estimated per serving · ${escapeHTML(recipe.servings || 1)} servings in recipe
          </p>
        </div>
      </article>
    `;
  }).join('');
}

window.findRecipes = async function () {
  const ingredients = window.getFoodCareRecipeIngredients?.() || [];

  if (!ingredients.length) {
    toast('Please add at least one ingredient.');
    return;
  }

  const diet = document.getElementById('dietFilter').value;
  const meal = document.getElementById('mealFilter').value;

  const onlyIngredients =
    document.getElementById('onlyMyIngredients').checked;

  const button = document.getElementById('findRecipesButton');
  const count = document.getElementById('recipeCount');

  const originalText = button.textContent;

  button.disabled = true;
  button.textContent = 'Creating recipes...';
  count.textContent = 'AI is thinking...';

  try {
    const { data, error } = await supabase.functions.invoke(
      'recipe-suggestions',
      {
        body: {
          ingredients,
          diet,
          meal,
          useOnlyIngredients: onlyIngredients,
          servings: 2
        }
      }
    );

    if (error) {
      throw new Error(error.message || 'Could not contact the recipe service.');
    }

    if (!data?.success || !Array.isArray(data.recipes)) {
      throw new Error(data?.error || 'No recipes were returned.');
    }

    if (!data.recipes.length) {
      throw new Error(data.notes || 'No suitable recipes were found.');
    }

    renderAIRecipes(data.recipes);

    if (data.notes) {
      const note = document.createElement('p');
      note.className = 'smallnote';
      note.style.marginTop = '12px';
      note.textContent = data.notes;
      document.getElementById('recipeGrid').after(note);
    }

    toast('Your AI recipes are ready!');
  } catch (error) {
    console.error('Food Care recipe error:', error);
    count.textContent = 'Could not generate recipes';
    toast(error.message || 'Something went wrong.');
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
};
