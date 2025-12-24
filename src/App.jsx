import React, { useState } from "react";
import ExcelUpload from "./component/ExcelUpload";
import AddBlock from "./component/AddBlock";

const App = () => {
  const [columns, setColumns] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [file, setFile] = useState(null);
  const [step, setStep] = useState(1);

  const handleUploadSuccess = () => setStep(2);
const parseConfigTemplate = (template) => {
  if (!template) return {};
  if (typeof template === "object") return template;
  try {
    return eval(`(${template})`);
  } catch {
    return {};
  }
};

const handleGenerateSuccess = async () => {
  try {
    const payload = {
      project: {
        project_name: "Demo Project",
        description: "",
      },
      blocks: blocks.map((b, index) => {
        const baseTemplate = parseConfigTemplate(b.frame?.config_template);

        return {
          block_order: index + 1,
          frame_id: b.frame?._id,

          //  FULL CONFIG TEMPLATE
          config_template: {
            ...baseTemplate,

            // replace text array
            text: b.frameTexts || [],

            // inject variables used in frame inputs
            variables: b.frameVariables || [],
          },

          // script text stays separate
          script_text: b.textarea || "",

          // condition stays same
          condition:
            b.type === "condition"
              ? {
                  col1: b.selected?.col1 || null,
                  cond: b.selected?.cond || null,
                  col2: b.useInputForCol2
                    ? b.selected?.inputValue
                    : b.selected?.col2,
                }
              : null,
        };
      }),
    };

    const res = await fetch("http://localhost:5000/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    // if (data.success) alert("Project saved successfully!");
  } catch (err) {
    console.error(err);
  }
};



  return (
 <div className="min-h-screen bg-gray-50 flex justify-center p-6 w-full">
  <div className="w-full flex flex-col items-center">
    <div className="text-sm text-gray-500 font-medium mb-4 self-end">Step {step}/2</div>
        {step === 1 && (
          
          <ExcelUpload
            file={file}
            setFile={setFile}
            columns={columns}
            setColumns={setColumns}
            setBlocks={setBlocks}
            onUploadSuccess={handleUploadSuccess}
          />
        
        )}
        {step === 2 && (
          
          <AddBlock
            columns={columns}
            blocks={blocks}
            setBlocks={setBlocks}
            onGenerateSuccess={handleGenerateSuccess}
          />
        
        )}
        {step > 1 && (
          <button
            className="mt-3 bg-gray-200 px-3 py-1 rounded"
            onClick={() => setStep(step - 1)}
          >
            Previous
          </button>
        )}
      </div>
    </div>
  );
};

export default App;
