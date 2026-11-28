<img width="1792" height="592" alt="Image" src="https://github.com/user-attachments/assets/34827c63-f5a1-4f5c-ba2f-f2c46d18babd" />

# Vocabulary Flashcard Dataset

A multilingual English vocabulary dataset for flashcards, language-learning apps, vocabulary games, and other educational projects.

The vocabulary selection is based on the **Oxford 3000 and 5000** word list. This dataset contains 3,357 entries and is an independently prepared resource.

Explore **3,357 vocabulary entries** across **A1–C1**, with short English definitions, translations in **9 languages**, and linked illustrations.

## What's inside

- **3,357 entries** with numeric IDs, words, parts of speech, and level labels.
- **9 translation languages:** Turkish, Korean, Japanese, Hindi, Vietnamese, Simplified Chinese, Polish, German, and Spanish.
- **4,926 WebP images** in the image library, including images beyond those referenced by the dataset.
- A **JSON Schema** for checking the data structure.
- An **MIT license** for reuse.

| Level | Entries |
| ----- | ------: |
| A1    |     489 |
| A2    |     521 |
| B1    |     465 |
| B2    |     882 |
| C1    |   1,000 |

## 📚 Oxford 5000 Vocabulary PDFs – Learn with Visual Flashcards

<img width="958" height="382" alt="Image" src="https://github.com/user-attachments/assets/383ce4b3-051b-4ef0-9e7f-8dfe065c2799" />

**Prefer ready-to-use learning materials instead of working with JSON data?**

| Language      | Vocabulary PDF                                                              |
| ------------- | --------------------------------------------------------------------------- |
| 🇨🇳 Chinese    | [English–Chinese Vocabulary](https://www.scribd.com/document/1092213173)    |
| 🇹🇷 Turkish    | [English–Turkish Vocabulary](https://www.scribd.com/document/1092213127)    |
| 🇯🇵 Japanese   | [English–Japanese Vocabulary](https://www.scribd.com/document/1092213083)   |
| 🇰🇷 Korean     | [English–Korean Vocabulary](https://www.scribd.com/document/1092210306)     |
| 🇻🇳 Vietnamese | [English–Vietnamese Vocabulary](https://www.scribd.com/document/1092210285) |
| 🇪🇸 Spanish    | [English–Spanish Vocabulary](https://www.scribd.com/document/1092210278)    |
| 🇮🇳 Hindi      | [English–Hindi Vocabulary](https://www.scribd.com/document/1092210257)      |
| 🇵🇱 Polish     | [English–Polish Vocabulary](https://www.scribd.com/document/1092210231)     |
| 🇩🇪 German     | [English–German Vocabulary](https://www.scribd.com/document/1092210202)     |

## Repository structure

```text
data/
  data.json          # Vocabulary entries
  data.schema.json   # JSON Schema (Draft 2020-12)
images/              # Illustrations with key-based filenames
LICENSE
README.md
```

## Data format

Each entry contains the following fields:

| Field          | Type    | Description                                               |
| -------------- | ------- | --------------------------------------------------------- |
| `id`           | Integer | Unique numeric ID; currently numbered from 1 to 3,357.    |
| `word`         | String  | English vocabulary word.                                  |
| `mean`         | String  | Short English dictionary-style definition.                |
| `type`         | String  | Part of speech, such as `noun` or `verb`.                 |
| `level`        | String  | Vocabulary level label.                                   |
| `translations` | Array   | Objects containing a `language` code and a `translation`. |
| `image`        | String  | Image path relative to the repository root.               |

Example, with the translation list shortened for readability:

```json
{
  "id": 1,
  "word": "action",
  "mean": "The process of doing something or moving to achieve a particular purpose.",
  "type": "noun",
  "level": "A1",
  "translations": [
    { "language": "tr", "translation": " aksiyon" },
    { "language": "de", "translation": "Handlung" },
    { "language": "es", "translation": "acción" }
  ],
  "image": "images/0059-JhJ6TN7.webp"
}
```

### Translation languages

| Code    | Language           |
| ------- | ------------------ |
| `tr`    | Turkish            |
| `ko`    | Korean             |
| `ja`    | Japanese           |
| `hi`    | Hindi              |
| `vi`    | Vietnamese         |
| `zh-CN` | Simplified Chinese |
| `pl`    | Polish             |
| `de`    | German             |
| `es`    | Spanish            |

### Image references

Use the `image` field to locate an illustration. Filenames use a numeric prefix and a random key, such as `0059-JhJ6TN7.webp`; they are independent of the entry's `id`.

Some entries share an image. The 20 entries without a dedicated illustration reference the shared fallback image, `images/2062-etUlhMF.webp` (originally `harmful.png`).

## AI-generated content

**The images and translations were generated using AI/LLM tools.** The English definitions were also generated with an LLM.

Generated content can contain translation errors, ambiguous meanings, or illustrations that do not fully match the intended sense. Review the entries relevant to your application, especially when using them as learning material. Corrections from speakers of the included languages are welcome.

## Share what you build

**Using this dataset in a commercial project or a published project? Please open an issue so we can showcase your work!**

Use a title such as `Showcase: Your Project Name` and include:

- Your project's name and public link.
- A short description of what it does and how it uses this dataset.
- A screenshot or demo, if available.
- How you would like your project or team to be credited.

Sharing your project is optional and is not an additional license requirement. We'd love to see what you create.

## Contributing

Found an incorrect translation, unclear definition, or mismatched image? Open an issue with the entry's `id`, its `word`, and your suggested correction. For translation corrections, include the language code.
