import { useState, useRef } from "react";
import "./Dictionary.css";

export default function Dictionary() {
  const [inputValue, setInputValue] = useState("");
  const [result, setResult] = useState({ visible: false, content: "" });
  const [copyBtnVisible, setCopyBtnVisible] = useState(false);
  const [copyBtnDisabled, setCopyBtnDisabled] = useState(false);
  const [searchBtnDisabled, setSearchBtnDisabled] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });
  const resultRef = useRef(null);

  function hasInternet() {
    if (!navigator.onLine) {
      toastMessage("no internet connection");
      return false;
    }
    return true;
  }

  function showLoading() {
    setSearchBtnDisabled(true);
    setResult({ visible: true, content: "loading..." });
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function hideLoading() {
    setSearchBtnDisabled(false);
  }

  function showError(err) {
    setResult({ visible: true, content: err });
    setCopyBtnVisible(false);
  }

  function toastMessage(msg) {
    setToast({ visible: true, message: msg });
    setTimeout(() => {
      setToast({ visible: false, message: "" });
    }, 1500);
  }

  async function getdata() {
    if (!hasInternet()) return;

    const word = inputValue.trim();
    if (!word) {
      toastMessage("no word entered");
      return;
    }

    showLoading();
    setCopyBtnVisible(false);
    await wait(1000);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
      );
      if (!response.ok) throw new Error("The word is not found");

      const data = await response.json();
      const info = data[0].meanings[0].definitions[0].definition;
      const noun = data[0].meanings[0].partOfSpeech;

      setResult({
        visible: true,
        content: (
          <>
            <span className="result-label">Word</span>
            <span className="result-value">{word}</span>
            <span className="result-label">Part of Speech</span>
            <span className="result-value part-of-speech">{noun}</span>
            <span className="result-label">Definition</span>
            <span className="result-value definition">{info}</span>
          </>
        ),
      });
      setCopyBtnVisible(true);
    } catch (error) {
      showError(error.message);
    }

    hideLoading();
  }

  async function copyText() {
    const text = resultRef.current?.innerText?.trim();
    if (!text) return;

    try {
      setCopyBtnDisabled(true);
      await navigator.clipboard.writeText(text);
      toastMessage("copied");
      await wait(1500);
      setCopyBtnDisabled(false);
    } catch {
      showError("failed to copy");
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") getdata();
  }

  return (
    <div className="page">
      <header className="site-header">
        <span className="header-logo">📖</span>
        <span className="header-title">Dictionary</span>
      </header>

      <main className="main-card">
        <div className="card-inner">
          <h2 className="card-heading">Look up a word</h2>
          <p className="card-sub">Instant definitions at your fingertips</p>

          <div className="input-row">
            <input
              id="input"
              className="word-input"
              placeholder="Enter a word…"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              id="btn"
              className="search-btn"
              onClick={getdata}
              disabled={searchBtnDisabled}
            >
              {searchBtnDisabled ? (
                <span className="spinner" />
              ) : (
                "Search"
              )}
            </button>
          </div>

          <div
            ref={resultRef}
            id="result"
            className={`result-box${result.visible ? " show" : ""}`}
          >
            {result.content}
          </div>

          {copyBtnVisible && (
            <button
              id="copy-btn"
              className="copy-btn"
              onClick={copyText}
              disabled={copyBtnDisabled}
            >
              {copyBtnDisabled ? "Copied!" : "Copy result"}
            </button>
          )}
        </div>
      </main>

      <div
        id="toast-msg"
        className={`toast${toast.visible ? " show" : ""}`}
      >
        {toast.message}
      </div>
    </div>
  );
}
