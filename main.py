from flask import Flask, request, jsonify
import subprocess
import tempfile
import os
import base64
import sys

app = Flask(__name__, static_folder='static', static_url_path='/static')

def read_html_file(filename):
    """Read HTML file from root directory."""
    try:
        with open(filename, "r") as f:
            return f.read()
    except FileNotFoundError:
        return "<h1>404 - Page Not Found</h1>", 404

@app.route("/")
def index():
    return read_html_file("index.html")

@app.route("/single-line")
def single_line():
    return read_html_file("single-line.html")

@app.route("/multiline")
def multiline():
    return read_html_file("multiline.html")

@app.route("/math-functions")
def math_functions():
    return read_html_file("math-functions.html")

@app.route("/barplot")
def barplot():
    return read_html_file("barplot.html")

@app.route("/scatter")
def scatter():
    return read_html_file("scatter.html")

@app.route("/histogram")
def histogram():
    return read_html_file("histogram.html")

@app.route("/docs/single-line")
def docs_single_line():
    return read_html_file("docs-single-line.html")

@app.route("/docs/multiline")
def docs_multiline():
    return read_html_file("docs-multiline.html")

@app.route("/docs/math-functions")
def docs_math_functions():
    return read_html_file("docs-math-functions.html")

@app.route("/docs/barplot")
def docs_barplot():
    return read_html_file("docs-barplot.html")

@app.route("/docs/scatter")
def docs_scatter():
    return read_html_file("docs-scatter.html")

@app.route("/docs/histogram")
def docs_histogram():
    return read_html_file("docs-histogram.html")

@app.route("/generate", methods=["POST"])
def generate_plot():
    try:
        input_file_name = request.form.get("input_file_name", "data.txt")
        gnuplot_code = request.form.get("gnuplot_code", "")
        output_type = request.form.get("output_type", "pngcairo size 800,600")
        output_filename = request.form.get("output_file", "output.png")

        data_files = request.files.getlist("data_file")

        with tempfile.TemporaryDirectory() as temp_dir:
            file_paths = []
            for i, data_file in enumerate(data_files):
                if data_file and data_file.filename:
                    filename = data_file.filename if i == 0 else f"data_{i}.txt"
                    file_path = os.path.join(temp_dir, filename)
                    data_file.save(file_path)
                    file_paths.append((filename, file_path))

            script_path = os.path.join(temp_dir, "script.gp")
            output_path = os.path.join(temp_dir, output_filename)

            script_content = gnuplot_code.replace(f'"{output_filename}"', f'"{output_path}"', 1)
            with open(script_path, "w") as f:
                f.write(script_content)

            cmd = ["gnuplot", script_path]
            result = subprocess.run(cmd, capture_output=True, text=True, cwd=temp_dir)

            if result.returncode != 0:
                raise Exception(f"GNUplot error: {result.stderr}")

            with open(output_path, "rb") as img_file:
                base64_image = base64.b64encode(img_file.read()).decode("utf-8")

            return jsonify({"success": True, "base64_image": base64_image})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)})

@app.errorhandler(404)
def not_found(error):
    return "<h1>404 - Page Not Found</h1>", 404

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
