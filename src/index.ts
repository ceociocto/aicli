#!/usr/bin/env node
import { Command } from "commander";
import { searchCommand } from "./commands/search.js";
import { infoCommand } from "./commands/info.js";
import { installCommand } from "./commands/install.js";
import { listCommand } from "./commands/list.js";
import { submitCommand } from "./commands/submit.js";

const program = new Command();

program
  .name("agentcli")
  .description("Discover, search, and install AI agent CLIs")
  .version("0.1.0");

searchCommand(program);
infoCommand(program);
installCommand(program);
listCommand(program);
submitCommand(program);

program.parse();
