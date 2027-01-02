import { hydrate, mount } from "svelte";
import "../../apps/web/src/app.css";
import Live from "./Live.svelte";

// the page is already written in the file, so it can be read before any of this has arrived. this brings it to life
const target = document.getElementById("app")!;
(target.hasChildNodes() ? hydrate : mount)(Live, { target });
