# GraphiX-Nu - GNUplot Visualization Platform

A powerful, interactive web-based GNUplot visualization platform for creating publication-quality scientific plots.

## Features

- **Six Plot Types**: Single Line, Multiline, Mathematical Functions, Bar Plot, Scatter Plot, and Histogram
- **Fully Customizable**: Control colors, styles, ranges, labels, and more
- **Multiple Export Formats**: PNG and PDF output
- **Live Code Preview**: See your GNUplot code in real-time as you configure plots
- **Comprehensive Documentation**: Built-in guides for each plot type
- **Modern UI**: Clean, minimalistic design with smooth animations

## Project Structure

```
graphix-nu/
├── main.py                 # Flask backend application
├── requirements.txt        # Python dependencies
├── Dockerfile             # Container configuration
├── render.yml             # Render.com deployment config
├── index.html             # Home page
├── single-line.html       # Single line plot page
├── multiline.html         # Multiline plot page
├── math-functions.html    # Mathematical functions page
├── barplot.html          # Bar plot page
├── scatter.html          # Scatter plot page
├── histogram.html        # Histogram page
├── docs-*.html           # Documentation pages for each plot type
└── static/
    ├── style.css         # Shared styling
    ├── single-line.js    # Single line plot logic
    ├── multiline.js      # Multiline plot logic
    ├── math-functions.js # Mathematical functions logic
    ├── barplot.js        # Bar plot logic
    ├── scatter.js        # Scatter plot logic
    └── histogram.js      # Histogram logic
```

## Installation

### Local Development

1. Install Python 3.11 or higher
2. Install GNUplot:
   ```bash
   # macOS
   brew install gnuplot

   # Ubuntu/Debian
   sudo apt-get install gnuplot

   # Windows
   choco install gnuplot
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the Flask app:
   ```bash
   python main.py
   ```

5. Open your browser to `http://localhost:5000`

### Docker Deployment

```bash
docker build -t graphix-nu .
docker run -p 5000:10000 graphix-nu
```

### Render.com Deployment

1. Connect your GitHub repository to Render.com
2. Create a new Web Service
3. Deploy using the `render.yml` configuration
4. Render will automatically install GNUplot and Python dependencies

## Usage

### Single Line Plot
1. Upload a data file with X and Y values
2. Customize plot title, labels, line color, style, and markers
3. Set axis ranges (optional)
4. Click "Generate Plot"

### Multiline Plot
1. Upload multiple data files (Ctrl+Click for multiple selection)
2. Customize shared settings
3. Each file automatically gets a unique color
4. Click "Generate Plot"

### Mathematical Functions
1. Enter function expressions (e.g., sin(x), x**2)
2. Set X range and sample count
3. Customize plot appearance
4. Click "Generate Plot"

### Bar Plot
1. Choose between manual input or file upload
2. For manual: enter categories and values as comma-separated lists
3. Customize bar color and orientation
4. Click "Generate Plot"

### Scatter Plot
1. Upload a two-column data file
2. Customize point colors, types, and sizes
3. Set axis ranges (optional)
4. Click "Generate Plot"

### Histogram
1. Upload a single-column data file
2. Choose binning method (by width or count)
3. Customize bar color and appearance
4. Click "Generate Plot"

## Technologies Used

- **Backend**: Flask 3.0.3
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Plotting**: GNUplot
- **Export Formats**: PNG (Cairo), PDF (Cairo)
- **Deployment**: Docker, Render.com

## Data Format

### For Line/Scatter/Histogram Plots
```
1 2
2 4
3 6
4 8
```
(One data point per line, values separated by space or tab)

### For Bar Plots
```
Category1 10
Category2 20
Category3 15
```

### For Multiline Plots
Same format as single line plots, one file per line series

### For Mathematical Functions
No data file needed - enter function expressions directly

## Supported GNUplot Functions

- **Trigonometric**: sin, cos, tan, asin, acos, atan
- **Exponential/Log**: exp, log, log10, sqrt
- **Utility**: abs, floor, ceil
- **Constants**: pi

## Output Formats

- **PNG**: Raster format, ideal for web and presentations
- **PDF**: Vector format, perfect for printing and publications

## Customization Options

### Available for All Plot Types
- Plot title
- Axis labels (X and Y)
- Axis ranges (min/max)
- Grid display
- Output format (PNG/PDF)

### Plot-Specific Options
- **Line Plots**: Color, style, width, markers
- **Multiline**: Legend position, shared line properties
- **Functions**: Function expressions, sample count
- **Bar Charts**: Color, orientation
- **Scatter**: Point color, type, size, transparency
- **Histogram**: Bin width/count, bar color, edge style

## Troubleshooting

### Plot appears empty
- Verify data file has numeric values in correct columns
- Check there are no header rows in the data file
- Ensure X and Y values are properly separated

### Lines are overlapping
- Increase line width for visibility
- Adjust colors for better contrast
- Use markers to distinguish points
- Zoom in using custom axis ranges

### GNUplot error
- Check function syntax for mathematical functions
- Ensure data files don't have corrupted values
- Verify GNUplot is properly installed

## Performance Notes

- Recommended maximum: 10-15 lines for multiline plots
- For histograms with dense data, use 30-50 bins for clarity
- Large datasets (>10,000 points) may take a few seconds to process

## Browser Support

- Chrome/Chromium (recommended)
- Firefox
- Safari
- Edge

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.

## Support

For documentation on specific plot types, visit the built-in documentation pages accessible from the home page.
