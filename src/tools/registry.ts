import type { StructuredTool } from "@langchain/core/tools";
import { bashTool } from "./bash";
import { editFileTool } from "./edit-file";
import { globTool } from "./glob";
import { grepTool } from "./grep";
import { readFileTool } from "./read-file";
import { webFetchTool } from "./web-fetch";
import { webSearchTool } from "./web-search";
import { writeFileTool } from "./write-file";

export function getAllTools(): StructuredTool[] {
  return [
    bashTool,
    readFileTool,
    writeFileTool,
    editFileTool,
    globTool,
    grepTool,
    webSearchTool,
    webFetchTool,
  ];
}
