function toggleBinMode() {
  const binMode = document.getElementById('binMode').value;
  document.getElementById('binCountGroup').style.display = binMode === 'count' ? 'block' : 'none';
}

function generatePlot() {
  const dataFile = document.getElementById('data_file').files[0];
  if (!dataFile) {
    alert('Please upload a data file');
    return;
  }

  const title = document.getElementById('title').value;
  const xlabel = document.getElementById('xlabel').value;
  const ylabel = document.getElementById('ylabel').value;
  const barColor = document.getElementById('barColor').value;
  const barStyle = document.getElementById('barStyle').value;
  const grid = document.getElementById('grid').checked;
  const binMode = document.getElementById('binMode').value;
  const binWidth = document.getElementById('binWidth').value;
  const binCount = document.getElementById('binCount').value;
  const outputType = document.getElementById('output_type').value;
  const outputExtension = outputType.includes('pdf') ? 'pdf' : 'png';
  const outputFilename = `output.${outputExtension}`;

  let gnuplotCode = `set terminal ${outputType}\n`;
  gnuplotCode += `set output "${outputFilename}"\n`;
  gnuplotCode += `set title "${title}"\n`;
  gnuplotCode += `set xlabel "${xlabel}"\n`;
  gnuplotCode += `set ylabel "${ylabel}"\n`;
  gnuplotCode += `set style data histogram\n`;
  gnuplotCode += `set style histogram clustered gap 1\n`;

  if (binMode === 'width') {
    gnuplotCode += `set boxwidth ${binWidth}\n`;
  } else {
    gnuplotCode += `n=int((stats_max-stats_min)/${binCount})+1\n`;
  }

  let edgeColor = '';
  if (barStyle !== 'none') {
    edgeColor = barStyle === 'gray' ? '#999999' : '#000000';
  }

  if (grid) {
    gnuplotCode += `set grid\n`;
  }

  gnuplotCode += `plot "${dataFile.name}" using 1:(1) smooth freq with boxes linecolor rgb "${barColor}"`;

  if (edgeColor) {
    gnuplotCode += ` fillstyle solid 0.75`;
  }

  gnuplotCode += `\n`;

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
  document.getElementById('binMode').addEventListener('change', toggleBinMode);

  const inputs = document.querySelectorAll('input[type="text"], input[type="number"], select, input[type="checkbox"]');
  inputs.forEach(input => {
    if (input.id !== 'binCount') {
      input.addEventListener('change', function() {
        if (document.getElementById('data_file').files.length > 0) {
          generatePlot();
        }
      });
    }
  });
});
