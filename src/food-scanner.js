
import { supabase } from './supabase.js';

const fileInput = document.getElementById('foodFile');
const preview = document.getElementById('foodPreview');
const scanButton = document.querySelector(
  '#page-scanner button.secondary'
);

async function prepareImage(file) {
  const image = await createImageBitmap(file);

  const maxDimension = 1600;
  const scale = Math.min(
    1,
    maxDimension / Math.max(image.width, image.height)
  );

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext('2d');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      result => result ? resolve(result) : reject(new Error('Image processing failed')),
      'image/jpeg',
      0.82
    );
  });

  if (blob.size > 5 * 1024 * 1024) {
    throw new Error('Image is too large. Please choose a smaller photo.');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read image.'));
    reader.readAsDataURL(blob);
  });

  return dataUrl.split(',')[1];
}

window.analyzeFood = async function () {
  const file = fileInput.files?.[0];

  if (!file) {
    toast('Please upload a food photo first.');
    return;
  }

  if (!file.type.startsWith('image/')) {
    toast('Please select a valid image.');
    return;
  }

  const originalText = scanButton.textContent;
  scanButton.disabled = true;
  scanButton.textContent = 'Analysing your meal...';

  document.getElementById('scanResult').style.display = 'none';

  try {
    const imageBase64 = await prepareImage(file);

    const { data, error } = await supabase.functions.invoke(
      'food-recognition',
      {
        body: {
          imageBase64,
          mimeType: 'image/jpeg',
          foodName: document.getElementById('scanName').value.trim()
        }
      }
    );

    if (error) {
      throw new Error(error.message || 'Could not contact the AI service.');
    }

    if (!data?.success || !data.analysis) {
      throw new Error(data?.error || 'No food analysis was returned.');
    }

    const analysis = data.analysis;
    const foods = Array.isArray(analysis.foods) ? analysis.foods : [];

    if (!foods.length) {
      throw new Error(
        analysis.notes || 'No food could be identified. Try a clearer photo.'
      );
    }

    const quantity = Math.max(
      1,
      Number(document.getElementById('scanQty').value) || 1
    );

    const total = analysis.total || {};

    const calories = Math.round(Number(total.calories) || 0);
    const protein = Math.round(Number(total.protein) || 0);
    const carbs = Math.round(Number(total.carbohydrates) || 0);
    const fat = Math.round(Number(total.fat) || 0);

    const draft = {
      name: foods.map(food => food.name).join(' + '),
      cal: Math.round(calories * quantity),
      p: Math.round(protein * quantity),
      c: Math.round(carbs * quantity),
      f: Math.round(fat * quantity)
    };

    window.setFoodCareScanDraft(draft);

    const foodRows = foods.map(food => `
      <tr>
        <td>${esc(food.name)}</td>
        <td>${esc(food.quantity)} ${esc(food.unit)}</td>
        <td>${Math.round(Number(food.calories) || 0)} kcal</td>
      </tr>
    `).join('');

    document.getElementById('scanResultBody').innerHTML = `
      <h2 style="font:600 26px 'Playfair Display',serif">
        ${draft.cal} kcal
      </h2>
      <p class="muted">${esc(draft.name)} · ${quantity} serving(s)</p>

      <table class="table">
        <thead>
          <tr>
            <th>Food</th>
            <th>Portion</th>
            <th>Calories</th>
          </tr>
        </thead>
        <tbody>${foodRows}</tbody>
      </table>

      <table class="table">
        <tr>
          <th>Protein</th>
          <th>Carbs</th>
          <th>Fat</th>
        </tr>
        <tr>
          <td>${draft.p} g</td>
          <td>${draft.c} g</td>
          <td>${draft.f} g</td>
        </tr>
      </table>

      <p class="smallnote">
        AI confidence: ${esc(analysis.confidence || 'unknown')}.
        ${esc(analysis.notes || 'Please review the food and portion estimates before saving.')}
      </p>
      <p class="smallnote">
        Nutrition values are approximate AI estimates, not exact measurements.
      </p>
    `;

    document.querySelector('#scanResult .pill').textContent = 'AI estimate';
    document.getElementById('scanResult').style.display = 'block';

    toast('Your meal has been analysed!');
  } catch (error) {
    console.error('Food Care scanner error:', error);
    toast(error.message || 'Something went wrong. Please try again.');
  } finally {
    scanButton.disabled = false;
    scanButton.textContent = originalText;
  }
};
