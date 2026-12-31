/*
  notice.js - Short messages at the bottom of the screen.

  How to use it: Notice.show("Hotovo")
                 Notice.show("New version", { label: "Update", action: () => ... })
  Depends on:    the element #notice of index.html.
*/
const Notice = (() => {

  const SECONDS = 4;
  let timer = 0;

  /** With a button, the message stays until it is used or another one comes. */
  function show(text, button = null) {
    const box = document.getElementById("notice");
    box.textContent = text;
    if (button) {
      const element = Object.assign(document.createElement("button"), { type: "button", textContent: button.label });
      element.addEventListener("click", button.action);
      box.append(element);
    }
    box.hidden = false;
    clearTimeout(timer);
    if (!button) timer = setTimeout(() => { box.hidden = true; }, SECONDS * 1000);
  }

  return { show };
})();
