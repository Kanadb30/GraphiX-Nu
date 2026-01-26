function toggleInputMode() {
  const inputMode = document.querySelector('input[name="inputMode"]:checked').value;
  document.getElementById('manualMode').style.display = inputMode === 'manual' ? 'block' : 'none';
  document.getElementById('fileMode').style.display = inputMode === 'file' ? 'block' : 'none';
}

function generateDataFromInput() {
  const categories = document.getElementById('categories').value
    .split(',')
    .map(c => c.trim())
    .filter(c => c);
  const values = document.getElementById('values').value
    .split(',')
    .map(v => v.trim())
    .filter(v => v);

  if (categories.length === 0 || values.length === 0) {
    throw new Error('Please enter both categories and values');
  }

  if (categories.length !== values.length) {
    throw new Error('Number of categories must match number of values');
  }

  let data = '';
  categories.forEach((cat, index) => {
    data += `${cat} ${values[index]}\n`;
  });

  return data;
}

function generatePlot() {
  const inputMode = document.querySelector('input[name="inputMode"]:checked').value;
  const title = document.getElementById('title').value;
  const xlabel = document.getElementById('xlabel').value;
  const ylabel = document.getElementById('ylabel').value;
  const barColor = document.getElementById('barColor').value;
  const orientation = document.getElementById('orientation').value;
  const grid = document.getElementById('grid').checked;
  const outputType = document.getElementById('output_type').value;
  const outputExtension = outputType.includes('pdf') ? 'pdf' : 'png';
  const outputFilename = `output.${outputExtension}`;

  let dataFile = null;
  let dataContent = '';

  if (inputMode === 'manual') {
    try {
      dataContent = generateDataFromInput();
      dataFile = new File([dataContent], 'bardata.txt', { type: 'text/plain' });
    } catch (error) {
      alert(error.message);
      return;
    }
  } else {
    dataFile = document.getElementById('data_file').files[0];
    if (!dataFile) {
      alert('Please upload a data file or switch to manual input');
      return;
    }
  }

  let gnuplotCode = `set terminal ${outputType}\n`;
  gnuplotCode += `set output "${outputFilename}"\n`;
  gnuplotCode += `set title "${title}"\n`;

  if (orientation === 'horizontal') {
    gnuplotCode += `set key left\n`;
    gnuplotCode += `set ylabel "${xlabel}"\n`;
    gnuplotCode += `set xlabel "${ylabel}"\n`;
    gnuplotCode += `plot "${dataFile.name}" using 2:1:xtic(1) with boxes linecolor rgb "${barColor}"\n`;
  } else {
    gnuplotCode += `set xlabel "${xlabel}"\n`;
    gnuplotCode += `set ylabel "${ylabel}"\n`;
    gnuplotCode += `plot "${dataFile.name}" using 1:2:xtic(1) with boxes linecolor rgb "${barColor}"\n`;
  }

  if (grid) {
    gnuplotCode = gnuplotCode.replace(`plot "${dataFile.name}"`, `set grid\nplot "${dataFile.name}"`);
  }

  document.getElementById('output_code').innerText = gnuplotCode;

  const formData = new FormData();
  formData.append('input_file_name', dataFile.name);
  formData.append('data_file', dataFile);
  formData.append('gnuplot_code', gnuplotCode);
  formData.append('output_type', outputType);
  formData.append('output_file', outputFilename);

  showLoading(true);

  fetch('/generate', {
    method: 'POST',
    body: formData
  })
    .then(response => response.json())
    .then(data => {
      showLoading(false);
      if (data.success) {
        displayPlot(data.base64_image, outputExtension);
      } else {
        showError(`Error: ${data.error}`);
      }
    })
    .catch(error => {
      showLoading(false);
      showError(`Error: ${error.message}`);
    });
}

function displayPlot(base64Image, extension) {
  const container = document.getElementById('plot-container');
  container.innerHTML = '';
  const placeholder = document.getElementById('plot-placeholder');
  placeholder.style.display = 'none';

  if (extension === 'png') {
    const img = document.createElement('img');
    img.src = `data:image/png;base64,${base64Image}`;
    img.style.maxWidth = '100%';
    img.style.borderRadius = '4px';
    container.appendChild(img);
  } else {
    const embed = document.createElement('embed');
    embed.src = `data:application/pdf;base64,${base64Image}`;
    embed.type = 'application/pdf';
    embed.style.width = '100%';
    embed.style.height = '600px';
    embed.style.borderRadius = '4px';
    container.appendChild(embed);
  }
}

function showLoading(show) {
  const loading = document.getElementById('loading');
  if (show) {
    loading.classList.add('show');
  } else {
    loading.classList.remove('show');
  }
}

function showError(message) {
  const container = document.getElementById('plot-container');
  container.innerHTML = `<div class="alert alert-error">${message}</div>`;
  document.getElementById('plot-placeholder').style.display = 'none';
}

function copyCode() {
  const code = document.getElementById('output_code').innerText;
  navigator.clipboard.writeText(code).then(() => {
    const btn = event.target;
    const originalText = btn.innerText;
    btn.innerText = 'Copied!';
    setTimeout(() => {
      btn.innerText = originalText;
    }, 2000);
  });
}

document.addEventListener('DOMContentLoaded', function() {
  const inputs = document.querySelectorAll('input[type="text"], input[type="number"], select, input[type="checkbox"]');
  inputs.forEach(input => {
    if (input.name !== 'inputMode') {
      input.addEventListener('change', function() {
        const inputMode = document.querySelector('input[name="inputMode"]:checked').value;
        if (inputMode === 'manual' && document.getElementById('categories').value && document.getElementById('values').value) {
          generatePlot();
        }
      });
    }
  });
});
