import { DoomAI } from "../integrations/DoomAI";
import { datesLabel, event } from "../lib/knowledge";

export default function Home() {
  return (
    <main>
      <div className="preview">
        <p className="edition">{event}</p>
        <h1>DOOM AI</h1>
        <p className="date">{datesLabel.en}</p>
        <p className="help">Open the chat to ask about HackSync in English, Hindi, or Hinglish.</p>
      </div>
      <DoomAI />
    </main>
  );
}
