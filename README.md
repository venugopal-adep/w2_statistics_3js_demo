# Probability & Hypothesis Demos

This repository contains a set of interactive HTML demos illustrating probability distributions and hypothesis testing. They are designed to be run locally in a browser or deployed via GitHub Pages.

Demos (launcher `index.html` lists them in order):

1. random_variable_demo.html
2. probability_distribution_demo.html
3. binomial_distribution_demo.html
4. uniform_distribution_demo.html
5. normal_playground.html
6. normal_distribution_demo.html
7. hypothesis_testing.html

How to preview locally

- Open `index.html` in your browser (double-click or use `open index.html` on macOS).
- Each demo is a static HTML file and should work without a server. If you prefer a local HTTP server (recommended for some browsers), you can run:

```bash
# Python 3
python3 -m http.server 8000
# Then open http://localhost:8000/index.html
```

Deploy to GitHub Pages

1. Create a GitHub repository and push these files to the `main` branch (or `gh-pages`).
2. In your repository settings enable GitHub Pages and select the branch root (main) as the source.
3. After the site builds, your demos will be available at `https://<username>.github.io/<repo>/index.html`.

Notes

- If you rename or move files, update `index.html` accordingly.
- Some demos reference external libs (Plotly, MathJax) via CDN. Make sure you have network access to load them.

If you'd like, I can also:

- Add a small JavaScript script to detect missing files and disable links
- Create a GitHub Actions workflow to auto-deploy to `gh-pages`

