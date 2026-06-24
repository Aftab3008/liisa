#!/usr/bin/env bun

import { createProgram } from "./cli/program";

const program = createProgram();
program.parse();
