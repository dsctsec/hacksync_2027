/**
 * TVAScreenCanvas.ts
 * High-performance 2D Canvas renderer for the TVA Vintage Monitor CRT Display.
 * Renders the Sacred Timeline, glowing horizontal line, animated branching nexus paths,
 * telemetry HUD, and 11 hackathon milestone events onto a 2048x1080 canvas texture.
 */

export interface TimelineEventDef {
  id: number;
  day: number;
  dateStr: string;
  time: string;
  title: string;
  tag: string;
  desc: string;
  originX: number;
  targetX: number;
  targetY: number;
  color: string;
  glowColor: string;
  activationStart: number; // progress (0.0 to 1.0) when branch begins growing
  activationEnd: number;   // progress when branch reaches target and event card appears
}

export const TVA_EVENTS: TimelineEventDef[] = [
  // DAY 1 - Antique Gold & Sage Temporal Continuum
  {
    id: 1,
    day: 1,
    dateStr: "14 JAN",
    time: "05:00 PM",
    title: "Welcome & Briefing",
    tag: "OPENING CEREMONY",
    desc: "Opening briefing & platform orientation",
    originX: 230,
    targetX: 300,
    targetY: 340,
    color: "#B99A60",
    glowColor: "rgba(185, 154, 96, 0.45)",
    activationStart: 0.12,
    activationEnd: 0.22,
  },
  {
    id: 2,
    day: 1,
    dateStr: "14 JAN",
    time: "06:00 PM",
    title: "PS Release & Selection",
    tag: "PROBLEM STATEMENTS",
    desc: "Problem statements unlocked across domains",
    originX: 360,
    targetX: 430,
    targetY: 740,
    color: "#D4BE8A",
    glowColor: "rgba(212, 190, 138, 0.45)",
    activationStart: 0.20,
    activationEnd: 0.30,
  },
  {
    id: 3,
    day: 1,
    dateStr: "14 JAN",
    time: "06:45 PM",
    title: "Hacking Begins!",
    tag: "TIMER INITIATED",
    desc: "Official timer starts, git repositories live",
    originX: 490,
    targetX: 560,
    targetY: 220,
    color: "#A8C58B",
    glowColor: "rgba(168, 197, 139, 0.45)",
    activationStart: 0.28,
    activationEnd: 0.38,
  },
  {
    id: 4,
    day: 1,
    dateStr: "14 JAN",
    time: "09:30 PM",
    title: "Mentorship Round 1",
    tag: "ARCHITECTURE AUDIT",
    desc: "Specialists assess system architecture",
    originX: 620,
    targetX: 690,
    targetY: 860,
    color: "#C3D5A4",
    glowColor: "rgba(195, 213, 164, 0.4)",
    activationStart: 0.36,
    activationEnd: 0.46,
  },

  // DAY 2 - Deep Teal & Soft Cyan Branches
  {
    id: 5,
    day: 2,
    dateStr: "15 JAN",
    time: "09:00 AM",
    title: "Mid-Eval Checkpoint",
    tag: "PROGRESS AUDIT",
    desc: "Core logic verification & baseline check",
    originX: 820,
    targetX: 890,
    targetY: 330,
    color: "#78A89A",
    glowColor: "rgba(120, 168, 154, 0.45)",
    activationStart: 0.44,
    activationEnd: 0.54,
  },
  {
    id: 6,
    day: 2,
    dateStr: "15 JAN",
    time: "02:00 PM",
    title: "Mentorship Round 2",
    tag: "REFINEMENT & APIS",
    desc: "Debugging assistance & optimization",
    originX: 950,
    targetX: 1020,
    targetY: 760,
    color: "#789B63",
    glowColor: "rgba(120, 155, 99, 0.45)",
    activationStart: 0.52,
    activationEnd: 0.62,
  },
  {
    id: 7,
    day: 2,
    dateStr: "15 JAN",
    time: "08:00 PM",
    title: "Pitch Deck Dry Run",
    tag: "DEMO FLOW REVIEW",
    desc: "Mentors critique demo flow & slide decks",
    originX: 1080,
    targetX: 1150,
    targetY: 200,
    color: "#4A8576",
    glowColor: "rgba(74, 133, 118, 0.4)",
    activationStart: 0.60,
    activationEnd: 0.70,
  },
  {
    id: 8,
    day: 2,
    dateStr: "15 JAN",
    time: "11:30 PM",
    title: "Midnight Sprint",
    tag: "CRITICAL TRIAGE",
    desc: "Developer lounge & critical bug triage",
    originX: 1210,
    targetX: 1280,
    targetY: 880,
    color: "#A8C58B",
    glowColor: "rgba(168, 197, 139, 0.45)",
    activationStart: 0.68,
    activationEnd: 0.78,
  },

  // DAY 3 - Muted Violet, Lavender & Victory Champagne
  {
    id: 9,
    day: 3,
    dateStr: "16 JAN",
    time: "09:00 AM",
    title: "Final Code Freeze",
    tag: "DEVFOLIO LOCK",
    desc: "Commits pushed & project locked",
    originX: 1410,
    targetX: 1480,
    targetY: 270,
    color: "#8A7C9E",
    glowColor: "rgba(138, 124, 158, 0.45)",
    activationStart: 0.76,
    activationEnd: 0.86,
  },
  {
    id: 10,
    day: 3,
    dateStr: "16 JAN",
    time: "11:00 AM",
    title: "Grand Jury Defense",
    tag: "LIVE DEFENSE",
    desc: "Live demonstrations before jury panel",
    originX: 1550,
    targetX: 1630,
    targetY: 810,
    color: "#A89CB9",
    glowColor: "rgba(168, 156, 185, 0.45)",
    activationStart: 0.82,
    activationEnd: 0.92,
  },
  {
    id: 11,
    day: 3,
    dateStr: "16 JAN",
    time: "03:00 PM",
    title: "Closing Ceremony",
    tag: "VICTORY & AWARDS",
    desc: "Winners, bounties & glory declared",
    originX: 1720,
    targetX: 1800,
    targetY: 370,
    color: "#B99A60",
    glowColor: "rgba(185, 154, 96, 0.5)",
    activationStart: 0.88,
    activationEnd: 0.98,
  },
];

export class TVAScreenRenderer {
  public canvas: HTMLCanvasElement;
  public ctx: CanvasRenderingContext2D;
  private width = 2048;
  private height = 1080;
  private centerY = 540;
  private startX = 140;
  private endX = 1910;

  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    const context = this.canvas.getContext("2d", { alpha: false });
    if (!context) {
      throw new Error("Unable to create 2D canvas context for TVA monitor screen");
    }
    this.ctx = context;
  }

  /**
   * Render the TVA CRT display at a given animation progress (0.0 to 1.0)
   * and optional elapsed time (for subtle pulse animations)
   */
  public render(progress: number, timeSeconds = 0): void {
    const { ctx, width, height, centerY, startX, endX } = this;

    // 1. Deep Phosphor CRT Background (Obsidian & Deep Forest)
    const bgGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      120,
      width * 0.5,
      height * 0.5,
      width * 0.65
    );
    bgGrad.addColorStop(0, "#080A09");
    bgGrad.addColorStop(0.65, "#050706");
    bgGrad.addColorStop(1, "#020302");

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Subtle Coordinate Grid
    ctx.strokeStyle = "rgba(168, 197, 139, 0.05)";
    ctx.lineWidth = 1;

    const gridStepX = 120;
    const gridStepY = 90;
    ctx.beginPath();
    for (let x = gridStepX; x < width; x += gridStepX) {
      ctx.moveTo(x, 70);
      ctx.lineTo(x, height - 70);
    }
    for (let y = 90; y < height - 60; y += gridStepY) {
      ctx.moveTo(70, y);
      ctx.lineTo(width - 70, y);
    }
    ctx.stroke();

    // 3. Retro TVA HUD Frame & Diagnostics
    this.drawHUD(ctx, width, height, progress, timeSeconds);

    // 4. Main Horizontal Sacred Timeline
    // Grows from left to right as progress moves from 0.0 to 0.95
    const mainLineRatio = Math.min(1.0, Math.max(0.0, progress * 1.05));
    const currentX = startX + (endX - startX) * mainLineRatio;

    if (mainLineRatio > 0.005) {
      // Glow pass (Wide: Muted Emerald)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(startX, centerY);
      ctx.lineTo(currentX, centerY);
      ctx.strokeStyle = "rgba(120, 155, 99, 0.20)";
      ctx.lineWidth = 16;
      ctx.stroke();

      // Glow pass (Medium: Sage)
      ctx.beginPath();
      ctx.moveTo(startX, centerY);
      ctx.lineTo(currentX, centerY);
      ctx.strokeStyle = "rgba(168, 197, 139, 0.60)";
      ctx.lineWidth = 6;
      ctx.stroke();

      // Core warm ivory laser
      ctx.beginPath();
      ctx.moveTo(startX, centerY);
      ctx.lineTo(currentX, centerY);
      ctx.strokeStyle = "rgba(240, 238, 230, 0.95)";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      // Leading temporal wave front spark
      if (mainLineRatio < 0.99) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(currentX, centerY, 8, 0, Math.PI * 2);
        ctx.fillStyle = "#F0EEE6";
        ctx.shadowColor = "#A8C58B";
        ctx.shadowBlur = 20;
        ctx.fill();
        ctx.restore();
      }
    }

    // 5. Render 11 Branching Milestone Paths
    for (const evt of TVA_EVENTS) {
      if (progress < evt.activationStart) continue;

      // Local branch growth factor (0.0 to 1.0)
      const branchProgress = Math.min(
        1.0,
        Math.max(0.0, (progress - evt.activationStart) / (evt.activationEnd - evt.activationStart))
      );

      this.drawBranch(ctx, evt, branchProgress, centerY, timeSeconds);
    }

    // 6. Authentic CRT Scanline & Edge Vignette Overlay
    this.drawCRTScanlines(ctx, width, height);
  }

  /**
   * Draw the TVA telemetry header and footer status
   */
  private drawHUD(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    progress: number,
    time: number
  ): void {
    ctx.save();

    // Top status strip
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.fillStyle = "#B99A60";
    ctx.fillText("[ TVA TEMPORAL SURVEILLANCE UNIT // SEC-616 ]", 80, 52);

    ctx.font = "16px 'Courier New', monospace";
    ctx.fillStyle = "rgba(240, 238, 230, 0.75)";
    ctx.fillText("SACRED TIMELINE // HACKSYNC 3.0 PROTOCOL", 800, 52);

    // Active status pill
    const pulseAlpha = 0.7 + Math.sin(time * 4) * 0.3;
    ctx.fillStyle = `rgba(168, 197, 139, ${pulseAlpha})`;
    ctx.beginPath();
    ctx.arc(1740, 48, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.fillStyle = "#A8C58B";
    ctx.fillText(progress > 0.85 ? "TIMELINE // COMPLETED" : "MONITORING // ACTIVE", 1756, 52);

    // Day region markers along top of timeline
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.fillStyle = "rgba(185, 154, 96, 0.85)";
    ctx.fillText("DAY 01 · 22 JAN 2027", 230, 85);

    ctx.fillStyle = "rgba(120, 168, 154, 0.85)";
    ctx.fillText("24-HOUR OFFLINE SPRINT", 820, 85);

    ctx.fillStyle = "rgba(168, 156, 185, 0.85)";
    ctx.fillText("DAY 02 · 23 JAN 2027", 1410, 85);

    // Bottom telemetry line
    ctx.font = "14px 'Courier New', monospace";
    ctx.fillStyle = "rgba(197, 199, 189, 0.50)";
    ctx.fillText("CHRONO COORD: 22.01.2027 -> 23.01.2027", 80, height - 35);
    ctx.fillText(`VARIANCE SYNC: ${Math.round(progress * 100)}%`, 860, height - 35);
    ctx.fillText("STABILITY THRESHOLD: NOMINAL [NO PRUNING REQUIRED]", 1420, height - 35);

    ctx.restore();
  }

  /**
   * Draw a single curved branching path with glowing nodes and milestone HUD tag
   */
  private drawBranch(
    ctx: CanvasRenderingContext2D,
    evt: TimelineEventDef,
    branchT: number,
    centerY: number,
    time: number
  ): void {
    const { originX, targetX, targetY, color, glowColor } = evt;

    // 1. Origin Node on main line (Pulsing ring)
    ctx.save();
    ctx.beginPath();
    ctx.arc(originX, centerY, 5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(originX, centerY, 9 + Math.sin(time * 3 + evt.id) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // 2. Compute smooth cubic bezier path for the branch
    // Control points:
    const cp1x = originX + (targetX - originX) * 0.45;
    const cp1y = centerY;
    const cp2x = originX + (targetX - originX) * 0.55;
    const cp2y = targetY;

    // Sample points along the cubic bezier according to branchT
    const steps = Math.max(4, Math.floor(branchT * 32));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(originX, centerY);

    let endPtX = originX;
    let endPtY = centerY;

    for (let i = 1; i <= steps; i++) {
      const u = (i / steps) * branchT;
      const inv = 1 - u;
      const x =
        inv * inv * inv * originX +
        3 * inv * inv * u * cp1x +
        3 * inv * u * u * cp2x +
        u * u * u * targetX;
      const y =
        inv * inv * inv * centerY +
        3 * inv * inv * u * cp1y +
        3 * inv * u * u * cp2y +
        u * u * u * targetY;
      ctx.lineTo(x, y);
      endPtX = x;
      endPtY = y;
    }

    // Wide glow
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 8;
    ctx.stroke();

    // Core stroke
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // 3. Growing front spark
    if (branchT < 0.98) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(endPtX, endPtY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.fill();
      ctx.restore();
    }

    // 4. Milestone Event Card / Tag (Revealed as branch completes, t >= 0.8)
    if (branchT >= 0.75) {
      const cardAlpha = Math.min(1.0, (branchT - 0.75) / 0.25);
      this.drawEventHUDCard(ctx, evt, cardAlpha);
    }
  }

  /**
   * Draw the high-contrast retro event tag at the target node
   */
  private drawEventHUDCard(
    ctx: CanvasRenderingContext2D,
    evt: TimelineEventDef,
    alpha: number
  ): void {
    const { targetX, targetY, color, dateStr, time, title, tag } = evt;
    const isAbove = targetY < this.centerY;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Target Diamond Node
    ctx.save();
    ctx.translate(targetX, targetY);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = color;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeStyle = "rgba(240, 238, 230, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-8, -8, 16, 16);
    ctx.restore();

    // Card Box Dimensions
    const cardWidth = 230;
    const cardHeight = 72;
    const cardX = targetX - 20;
    const cardY = isAbove ? targetY - cardHeight - 16 : targetY + 16;

    // Card Background Box with glass border (Black Forest)
    ctx.fillStyle = "rgba(16, 21, 16, 0.94)";
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    // Rounded rectangle
    const radius = 8;
    ctx.beginPath();
    ctx.moveTo(cardX + radius, cardY);
    ctx.lineTo(cardX + cardWidth - radius, cardY);
    ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + radius);
    ctx.lineTo(cardX + cardWidth, cardY + cardHeight - radius);
    ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - radius, cardY + cardHeight);
    ctx.lineTo(cardX + radius, cardY + cardHeight);
    ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - radius);
    ctx.lineTo(cardX, cardY + radius);
    ctx.quadraticCurveTo(cardX, cardY, cardX + radius, cardY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Date & Time Pill Header
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.fillStyle = color;
    ctx.fillText(`${dateStr} // ${time}`, cardX + 12, cardY + 22);

    // Event Title
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.fillStyle = "#F0EEE6";
    // Truncate if too long
    const displayTitle = title.length > 22 ? title.substring(0, 20) + "…" : title;
    ctx.fillText(displayTitle, cardX + 12, cardY + 44);

    // Sub-badge Tag
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.fillStyle = "rgba(197, 199, 189, 0.80)";
    ctx.fillText(tag, cardX + 12, cardY + 62);

    ctx.restore();
  }

  /**
   * CRT scanline shading and gentle lens vignette
   */
  private drawCRTScanlines(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1.8);
    }

    // Corner Vignette
    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      height * 0.45,
      width * 0.5,
      height * 0.5,
      width * 0.65
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(0.8, "rgba(0, 0, 0, 0.35)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.85)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    ctx.restore();
  }
}
