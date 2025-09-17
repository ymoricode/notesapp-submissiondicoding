class LoadingIndicator extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    const wrapper = document.createElement("div");
    wrapper.setAttribute("class", "loading-wrapper");
    wrapper.innerHTML = `<div class="spinner"></div><slot></slot>`;

    const style = document.createElement("style");
    style.textContent = `
      .loading-wrapper {
        display: flex;
        align-items: center;
        justify-content: center; /* Center horizontally */
        gap: 8px;
        min-height: 60px; /* Optional: ensures vertical centering if parent is taller */
        width: 100%;
      }
      .spinner {
        width: 20px; height: 20px; border-radius: 50%;
        border: 3px solid rgba(0,0,0,0.2); border-top-color: #000;
        animation: spin 1s linear infinite;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    `;

    shadow.appendChild(style);
    shadow.appendChild(wrapper);
  }
}
customElements.define("loading-indicator", LoadingIndicator);
