// What an editor mounts next to the framework: the transfer from and to Studio
// and the menu with undo and redo.
import {mountTools} from "./toolbar.mjs";
import {receive} from "./transfer.mjs";

export function prepare(app) {
  const mountReturn = receive(app);
  return () => {
    mountReturn?.();
    mountTools();
  };
}
