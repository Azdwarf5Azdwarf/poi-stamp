const { Plugin, SuggestModal, PluginSettingTab, Setting, Platform } = require("obsidian");

const DEFAULT_IDENTITIES = ["poi@Vide", "sprite@Altair"];
const VAULT_TRAIL = ".poi/trail";

function getDesktopModules() {
  try {
    return { fs: require("fs"), path: require("path"), os: require("os") };
  } catch {
    return null;
  }
}

function importDesktopIdentities() {
  const m = getDesktopModules();
  if (!m) return null;
  try {
    const meFile = m.path.join(m.os.homedir(), ".poi", "me");
    return m.fs.readFileSync(meFile, "utf8").split("\n").map(l => l.trim()).filter(Boolean);
  } catch {
    return null;
  }
}

function appendDesktopTrail(line) {
  const m = getDesktopModules();
  if (!m) return;
  try {
    const trailFile = m.path.join(m.os.homedir(), ".poi", "trail");
    m.fs.appendFileSync(trailFile, line);
  } catch {}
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
    return this.identities.filter(id => id.toLowerCase().includes(q));
  }

  renderSuggestion(id, el) {
    el.createEl("div", { text: `[${id}]` });
  }

  onChooseSuggestion(id) {
    this.onChoose(id);
  }
}

class PoiStampSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Poi Stamp" });

    new Setting(containerEl)
      .setName("Identities")
      .setDesc("One per line")
      .addTextArea(text => {
        text
          .setPlaceholder("poi@Vide\nsprite@Altair")
          .setValue(this.plugin.settings.identities.join("\n"))
          .onChange(async (value) => {
            this.plugin.settings.identities = value.split("\n").map(l => l.trim()).filter(Boolean);
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 4;
        text.inputEl.cols = 30;
      });

    new Setting(containerEl)
      .setName("Mirror to ~/.poi/trail")
      .setDesc("Also write trail to ~/.poi/trail (desktop only)")
      .addToggle(toggle => {
        toggle
          .setValue(this.plugin.settings.mirrorDesktopTrail)
          .onChange(async (value) => {
            this.plugin.settings.mirrorDesktopTrail = value;
            await this.plugin.saveSettings();
          });
      });
  }
}

module.exports = class PoiStampPlugin extends Plugin {
  async onload() {
    await this.loadSettings();

    this.addSettingTab(new PoiStampSettingTab(this.app, this));

    this.addCommand({
      id: "poi-stamp",
      name: "Stamp identity",
      editorCallback: (editor, view) => {
        const ids = this.settings.identities;
        if (ids.length === 0) return;
        if (ids.length === 1) {
          this.stamp(editor, view, ids[0]);
          return;
        }
        new IdentityModal(this.app, ids, id => {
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
        const ids = this.settings.identities;
        if (ids.length === 0) return;
        if (ids.length === 1) {
          this.appendTrail(ids[0], file.path);
          return;
        }
        new IdentityModal(this.app, ids, id => {
          this.appendTrail(id, file.path);
        }).open();
      },
    });
  }

  stamp(editor, view, identity) {
    const ts = Math.floor(Date.now() / 1000);
    editor.replaceSelection(`[[${identity}]] ${ts} `);
    if (view.file) {
      this.appendTrail(identity, view.file.path);
    }
  }

  async appendTrail(identity, filePath) {
    const ts = Math.floor(Date.now() / 1000);
    const line = `${ts} ${identity} touched ${filePath}\n`;

    const adapter = this.app.vault.adapter;
    try {
      const dirExists = await adapter.exists(".poi");
      if (!dirExists) await adapter.mkdir(".poi");
      let existing = "";
      if (await adapter.exists(VAULT_TRAIL)) {
        existing = await adapter.read(VAULT_TRAIL);
      }
      await adapter.write(VAULT_TRAIL, existing + line);
    } catch {}

    if (Platform.isDesktop && this.settings.mirrorDesktopTrail) {
      appendDesktopTrail(line);
    }
  }

  async loadSettings() {
    const data = await this.loadData();
    const defaults = { identities: [], mirrorDesktopTrail: true };
    this.settings = Object.assign({}, defaults, data);

    if (this.settings.identities.length === 0) {
      const imported = importDesktopIdentities();
      if (imported && imported.length > 0) {
        this.settings.identities = imported;
      } else {
        this.settings.identities = DEFAULT_IDENTITIES;
      }
      await this.saveSettings();
    }
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
};
