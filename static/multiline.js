const colors = ['red', 'blue', 'green', 'orange', 'purple', 'cyan', 'brown', 'pink'];

function updateFileList() {
  const files = document.getElementById('data_files').files;
  const fileList = document.getElementById('fileList');
  const selectedFiles = document.getElementById('selectedFiles');

  if (files.length > 0) {
    fileList.style.display = 'block';
    selectedFiles.innerHTML = '';
    Array.from(files).forEach((file, index) => {
      const li = document.createElement('li');
      li.style.padding = '4px 0';
      li.style.fontSize = '12px';
      li.style.color = '#4b5563';
      li.innerHTML = `<span style="display: inline-block; width: 12px; height: 12px; background-color: ${colors[index % colors.length]}; margin-right: 8px; border-radius: 2px;"></span>${file.name}`;
      selectedFiles.appendChild(li);
    });
  } else {
    fileList.style.display = 'none';
  }
}

function generatePlot() {
  const dataFiles = document.getElementById('data_files').files;
  if (dataFiles.length === 0) {
    alert('Please upload at least one data file');
    return;
  }

  const title = document.getElementById('title').value;
  const xlabel = document.getElementById('xlabel').value;
  const ylabel = document.getElementById('ylabel').value;
  const lineWidth = document.getElementById('lineWidth').value;
  const legend = document.getElementById('legend').value;
  const grid = document.getElementById('grid').checked;
  const xmin = document.getElementById('xmin').value;
  const xmax = document.getElementById('xmax').value;
  const ymin = document.getElementById('ymin').value;
  const ymax = document.getElementById('ymax').value;
  const outputType = document.getElementById('output_type').value;
  const outputExtension = outputType.includes('pdf') ? 'pdf' : 'png';
  const outputFilename = `output.${outputExtension}`;

  let gnuplotCode = `set terminal ${outputType}\n`;
  gnuplotCode += `set output "${outputFilename}"\n`;
  gnuplotCode += `set title "${title}"\n`;
  gnuplotCode += `set xlabel "${xlabel}"\n`;
  gnuplotCode += `set ylabel "${ylabel}"\n`;

  if (grid) {
    gnuplotCode += `set grid\n`;
  }

  gnuplotCode += `set key ${legend}\n`;

  if (xmin || xmax) {
    const xminVal = xmin || '*';
    const xmaxVal = xmax || '*';
    gnuplotCode += `set xrange [${xminVal}:${xmaxVal}]\n`;
  }

  if (ymin || ymax) {
    const yminVal = ymin || '*';
    const ymaxVal = ymax || '*';
    gnuplotCode += `set yrange [${yminVal}:${ymaxVal}]\n`;
  }

  gnuplotCode += `plot `;
  const plotCommands = [];
  Array.from(dataFiles).forEach((file, index) => {
    const color = colors[index % colors.length];
    const title = file.name.replace(/\.[^/.]+$/, '');
    plotCommands.push(`"${file.name}" using 2:xtic(1) with lines linewidth ${lineWidth} linecolor rgb "${color}" title "${title}"`);
  });
  gnuplotCode += plotCommands.join(', ') + '\n';

  document.getElementById('output_code').innerText = gnuplotCode;

  const formData = new FormData();
  Array.from(dataFiles).forEach(file => {
    formData.append('data_file', file);
  });
  formData.append('input_file_name', dataFiles[0].name);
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
  document.getElementById('data_files').addEventListener('change', updateFileList);

  const inputs = document.querySelectorAll('input[type="text"], input[type="number"], select, input[type="checkbox"]');
  inputs.forEach(input => {
    input.addEventListener('change', function() {
      if (document.getElementById('data_files').files.length > 0) {
        generatePlot();
      }
    });
  });
});
