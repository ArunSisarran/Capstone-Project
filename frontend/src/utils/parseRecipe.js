// lines like "step 1" are markers, not steps -Arun
const STEP_MARKER = /^(step\s*)?\d+\s*[.:)]?$/i;
// the import ends every recipe with "Recipe from TheMealDB (url)", a credit, not a step -Arun
const CREDIT = /^recipe from /i;

// expects the import format: "ingredients:" list, then "instructions:" -Arun
export function parseRecipe(text = ""){
    const [head, body] = text.includes("Instructions:") ? text.split("Instructions:", 2) : ["", text];
    const ingredients = head.split("\n")
        .map((line) => line.trim())
        .filter((line) => line.startsWith("-"))
        .map((line) => line.replace(/^-\s*/, "").replace(/\s+/g, " "))
        .filter(Boolean);
    const lines = body.split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !STEP_MARKER.test(line));
    const steps = lines.filter((line) => !CREDIT.test(line));
    const credit = lines.find((line) => CREDIT.test(line))?.replace(/\s*\(https?:\/\/[^)]*\)\s*$/, "") || null;
    return {ingredients, steps, credit};
}
