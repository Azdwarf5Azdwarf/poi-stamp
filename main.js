const { Plugin, SuggestModal } = require("obsidian");
const fs = require("fs");
const path = require("path");
const os = require("os");

const POI_DIR = path.join(os.homedir(), ".poi");
const ME_FILE = path.join(POI_DIR, "me");
const TRAIL_FILE = path.join(POI_DIR, "trail");

function readIdentities() {
  try {
    return fs
      .readFileSync(ME_FILE, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  } catch {
    return ["poi@Vide", "sprite@Altair"];
  }
}

function appendTrail(identity, filePath) {
  const ts = Math.floor(Date.now() / 1000);
  const line = `${ts} ${identity} touched ${filePath}\n`;
  fs.appendFileSync(TRAIL_FILE, line);
}

class IdentityModal extends SuggestModal {
  constructor(app, identities, onChoose) {
    super(app);
    this.identities = identities;
    this.onChoose = onChoose;
    this.setPlaceholder("Choose identity");
  }

  getSuggestions(query) {
    const q = query.toLowerCase();
    return this.identities.filter((id) => id.toLowerCase().includes(q));
  }

  renderSuggestion(id, el) {
    el.createEl("div", { text: `[${id}]` });
  }

  onChooseSuggestion(id) {
    this.onChoose(id);
  }
}

module.exports = class PoiStampPlugin extends Plugin {
  async onload() {
    this.addCommand({
      id: "poi-stamp",
      name: "Stamp identity",
      editorCallback: (editor, view) => {
        const identities = readIdentities();
        if (identities.length === 1) {
          this.stamp(editor, view, identities[0]);
          return;
        }
        new IdentityModal(this.app, identities, (id) => {
          this.stamp(editor, view, id);
        }).open();
      },
    });

    this.addCommand({
      id: "poi-touch",
      name: "Touch (leave trail only)",
      callback: () => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return;
        const identities = readIdentities();
        if (identities.length === 1) {
          appendTrail(identities[0], file.path);
          return;
        }
        new IdentityModal(this.app, identities, (id) => {
          appendTrail(id, file.path);
        }).open();
      },
    });
  }

  stamp(editor, view, identity) {
    const ts = Math.floor(Date.now() / 1000);
    editor.replaceSelection(`[[${identity}]] ${ts} `);
    const file = view.file;
    if (file) {
      appendTrail(identity, file.path);
    }
  }
};
