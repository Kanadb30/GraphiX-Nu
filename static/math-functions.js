const colors = ['red', 'blue', 'green', 'orange', 'purple'];

function generatePlot() {
  const func1 = document.getElementById('function1').value.trim();
  const func2 = document.getElementById('function2').value.trim();
  const func3 = document.getElementById('function3').value.trim();
  const xmin = document.getElementById('xmin').value;
  const xmax = document.getElementById('xmax').value;
  const samples = document.getElementById('samples').value;
  const title = document.getElementById('title').value;
  const xlabel = document.getElementById('xlabel').value;
  const ylabel = document.getElementById('ylabel').value;
  const lineWidth = document.getElementById('lineWidth').value;
  const legend = document.getElementById('legend').value;
  const grid = document.getElementById('grid').checked;
  const outputType = document.getElementById('output_type').value;
  const outputExtension = outputType.includes('pdf') ? 'pdf' : 'png';
  const outputFilename = `output.${outputExtension}`;

  if (!func1) {
    alert('Please enter at least one function');
    return;
  }

  let gnuplotCode = `set terminal ${outputType}\n`;
  gnuplotCode += `set output "${outputFilename}"\n`;
  gnuplotCode += `set title "${title}"\n`;
  gnuplotCode += `set xlabel "${xlabel}"\n`;
  gnuplotCode += `set ylabel "${ylabel}"\n`;
  gnuplotCode += `set samples ${samples}\n`;
  gnuplotCode += `set xrange [${xmin}:${xmax}]\n`;

  if (grid) {
    gnuplotCode += `set grid\n`;
  }

  gnuplotCode += `set legend ${legend}\n`;
  gnuplotCode += `plot `;

  const functions = [];
  let funcIndex = 0;

  if (func1) {
    functions.push(`${func1} with lines linewidth ${lineWidth} linecolor rgb "${colors[funcIndex % colors.length]}" title "${func1}"`);
    funcIndex++;
  }

  if (func2) {
    functions.push(`${func2} with lines linewidth ${lineWidth} linecolor rgb "${colors[funcIndex % colors.length]}" title "${func2}"`);
    funcIndex++;
  }

  if (func3) {
    functions.push(`${func3} with lines linewidth ${lineWidth} linecolor rgb "${colors[funcIndex % colors.length]}" title "${func3}"`);
  }

  gnuplotCode += functions.join(', ') + '\n';

  document.getElementById('output_code').innerText = gnuplotCode;

  const formData = new FormData();
  const dummyFile = new File(['x y\n'], 'dummy.txt', { type: 'text/plain' });
  formData.append('data_file', dummyFile);
  formData.append('input_file_name', 'dummy.txt');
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
    input.addEventListener('change', function() {
      generatePlot();
    });
  });
});
