import React, { useEffect, useState } from "react";
import Select from "react-select";

const conditionOptions = [
  { label: "IN", value: "IN" },
  { label: "NOT_IN", value: "NOT_IN" },
  { label: "EQUALS", value: "EQUALS" },
  { label: "NOT_EQUALS", value: "NOT_EQUALS" },
  { label: "LESS_THAN", value: "LESS_THAN" },
  { label: "GREATER_THAN", value: "GREATER_THAN" },
];

const customStyles = {
  control: (base) => ({
    ...base,
    minHeight: "36px",
    borderRadius: "0.5rem",
    borderColor: "#d1d5db",
    boxShadow: "none",
  }),
  menu: (base) => ({
    ...base,
    borderRadius: "0.5rem",
    zIndex: 20,
  }),
};

const AddBlock = ({ columns, blocks, setBlocks, onGenerateSuccess }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [frames, setFrames] = useState([]);

  const columnOptions = columns.map((c) => ({ label: c, value: c }));

  /* =======================
     UTILS
  ======================== */
  const extractVariables = (text = "") => {
    const matches = text.match(/\[([^\]]+)\]/g) || [];
    return matches.map((m) => m.replace("[", "").replace("]", ""));
  };

  const parseConfigTemplate = (template) => {
    if (!template) return {};
    if (typeof template === "object") return template;
    try {
      return eval(`(${template})`);
    } catch {
      return {};
    }
  };

  /* =======================
     FETCH FRAMES
  ======================== */
  useEffect(() => {
    fetch("http://localhost:5000/api/frames")
      .then((res) => res.json())
      .then(setFrames)
      .catch(console.error);
  }, []);

  /* =======================
     ADD BLOCKS
  ======================== */
  const handleAddText = () => {
    setBlocks((prev) => [
      ...prev,
      {
        type: "text",
        textarea: "",
        frame: null,
        frameTexts: [],
        scriptVariables: [],
        frameVariables: [],
        activeTarget: { type: "textarea" },
      },
    ]);
  };

  const handleAddCondition = () => {
    setBlocks((prev) => [
      ...prev,
      {
        type: "condition",
        textarea: "",
        selected: { col1: null, cond: null, col2: null, inputValue: null },
        useInputForCol2: false,
        col2InputValue: "",
        frame: null,
        frameTexts: [],
        scriptVariables: [],
        frameVariables: [],
        activeTarget: { type: "textarea" },
      },
    ]);
  };


  const handleFrameSelect = (index, frame) => {
    const updated = [...blocks];
    const template = parseConfigTemplate(frame.config_template);
    const textCount = template?.text?.length || 0;

    updated[index].frame = frame;
    updated[index].frameTexts = Array(textCount).fill("");
    updated[index].frameVariables = [];

    setBlocks(updated);
  };

  const setTextareaActive = (i) => {
    const updated = [...blocks];
    updated[i].activeTarget = { type: "textarea" };
    setBlocks(updated);
  };

  const setFrameInputActive = (i, textIndex) => {
    const updated = [...blocks];
    updated[i].activeTarget = { type: "frameText", textIndex };
    setBlocks(updated);
  };

  const handleInsertVariable = (blockIndex, variable) => {
  const updated = [...blocks];
  const block = updated[blockIndex];

  if (block.activeTarget.type === "textarea") {
    block.textarea += ` [${variable}]`;
    block.scriptVariables = extractVariables(block.textarea);
  }

  if (block.activeTarget.type === "frameText") {
    const i = block.activeTarget.textIndex;
    block.frameTexts[i] += ` [${variable}]`;

    const allFrameText = block.frameTexts.join(" ");
    block.frameVariables = extractVariables(allFrameText);
  }

  setBlocks(updated);
};


const handleTextareaChange = (i, value) => {
  const updated = [...blocks];

  updated[i].textarea = value;

  // variables ONLY from textarea text
  updated[i].scriptVariables = extractVariables(value);

  setBlocks(updated);
};


const handleFrameTextChange = (blockIndex, textIndex, value) => {
  const updated = [...blocks];

  updated[blockIndex].frameTexts[textIndex] = value;

  const allFrameText = updated[blockIndex].frameTexts.join(" ");

  updated[blockIndex].frameVariables = extractVariables(allFrameText);

  setBlocks(updated);
};


  const handleSelectChange = (i, key, value) => {
    const updated = [...blocks];
    updated[i].selected[key] = value;
    setBlocks(updated);
  };

  const handleToggleCol2Input = (i) => {
    const updated = [...blocks];
    updated[i].useInputForCol2 = !updated[i].useInputForCol2;
    updated[i].col2InputValue = "";
    updated[i].selected.inputValue = null;
    setBlocks(updated);
  };

  const handleCol2InputChange = (i, value) => {
    const updated = [...blocks];
    updated[i].col2InputValue = value;
    updated[i].selected.inputValue = value;
    setBlocks(updated);
  };

  const handleDeleteBlock = (index) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white shadow-xl rounded-xl p-4 border h-full flex flex-col w-[60vw] mx-auto">
      <h2 className="font-semibold mb-4">Add Block</h2>

      <div className="relative mb-3">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-xl"
        >
          + Add
        </button>

        {dropdownOpen && (
          <div className="absolute bg-white border rounded shadow w-40 z-10">
            <button onClick={handleAddText} className="block w-full px-4 py-2 text-left hover:bg-gray-100">
              Add Text
            </button>
            <button onClick={handleAddCondition} className="block w-full px-4 py-2 text-left hover:bg-gray-100">
              Add Condition
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {blocks.map((block, index) => (
          <div key={index} className="border rounded-lg p-3 mb-4 relative">
            <button onClick={() => handleDeleteBlock(index)} className="absolute top-1 right-2 text-red-500">
              ×
            </button>

            <Select
              styles={customStyles}
              options={frames.map((f) => ({ label: f.frame_name, value: f }))}
              placeholder="Select Frame"
              onChange={(opt) => handleFrameSelect(index, opt.value)}
              className="mb-2"
            />

            {/* SINGLE VARIABLE DROPDOWN */}
            <Select
              options={columnOptions}
              styles={customStyles}
              placeholder="Insert Variable"
              onChange={(o) => handleInsertVariable(index, o.value)}
              className="mb-2 w-60"
            />

            {block.frameTexts.map((val, i) => (
              <input
                key={i}
                value={val}
                onFocus={() => setFrameInputActive(index, i)}
                onChange={(e) => handleFrameTextChange(index, i, e.target.value)}
                placeholder={`Frame Text ${i + 1}`}
                className="w-full border rounded p-1 mb-2"
              />
            ))}

            {block.type === "condition" && (
              <div className="grid md:grid-cols-3 gap-2 mb-2">
                <Select options={columnOptions} styles={customStyles} placeholder="Column 1"
                  onChange={(o) => handleSelectChange(index, "col1", o?.value)} />
                <Select options={conditionOptions} styles={customStyles} placeholder="Condition"
                  onChange={(o) => handleSelectChange(index, "cond", o?.value)} />
                {!block.useInputForCol2 ? (
                  <Select options={columnOptions} styles={customStyles} placeholder="Column 2"
                    onChange={(o) => handleSelectChange(index, "col2", o?.value)} />
                ) : (
                  <input value={block.col2InputValue}
                    onChange={(e) => handleCol2InputChange(index, e.target.value)}
                    className="border rounded p-1" />
                )}
                <label className="text-sm">
                  <input type="checkbox" checked={block.useInputForCol2}
                    onChange={() => handleToggleCol2Input(index)} /> Use custom input
                </label>
              </div>
            )}

            <textarea
              value={block.textarea}
              onFocus={() => setTextareaActive(index)}
              onChange={(e) => handleTextareaChange(index, e.target.value)}
              rows={3}
              className="w-full border rounded p-2"
              placeholder="Enter script text..."
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-3">
        <button onClick={onGenerateSuccess} className="bg-blue-500 text-white px-4 py-2 rounded">
          Save Project
        </button>
      </div>
    </div>
  );
};

export default AddBlock;
