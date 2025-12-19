const EDITOR_WIDTH = 512;
const EDITOR_HEIGHT = 512;

const COLOR_PALETTE: string[] = [
  '#140c1c',
  '#442434',
  '#30346d',
  '#4e4a4e',
  '#844c30',
  '#346524',
  '#d04648',
  '#747161',
  '#587dce',
  '#d27d2c',
  '#8495a1',
  '#6caa2c',
  '#d2aa99',
  '#6cc2ca',
  '#dad45e',
  '#deeed6',
];

let selectedColorIndex = 0;

let drawContext: CanvasRenderingContext2D | null = null;

const EDITOR_PIXEL_WIDTH = EDITOR_WIDTH / 8;
const EDITOR_PIXEL_HEIGHT = EDITOR_HEIGHT / 8;

let editorPixels: number[][] = new Array(8).fill(0).map((x) => new Array(8).fill(0));
const hoverPosition = { x: -1, y: -1 };

document.addEventListener('DOMContentLoaded', main);

async function main() {
  setupCanvas();
  setupColorSelector();
}

function setupCanvas() {
  const canvasElement: HTMLCanvasElement | null = document.querySelector('canvas.sprite-editor');
  if (!canvasElement) return;
  canvasElement.addEventListener('click', onClickCanvas);
  canvasElement.addEventListener('mousemove', onMouseMoveCanvas);
  canvasElement.addEventListener('mouseout', () => updateHoverPosition(-1, -1));
  canvasElement.addEventListener('contextmenu', (event) => event.preventDefault());

  canvasElement.width = EDITOR_WIDTH;
  canvasElement.height = EDITOR_HEIGHT;
  drawContext = canvasElement.getContext('2d');

  updateCanvas();
}

function onClickCanvas(event: PointerEvent) {
  const x = event.offsetX;
  const y = event.offsetY;

  const px = Math.floor(x / EDITOR_PIXEL_WIDTH);
  const py = Math.floor(y / EDITOR_PIXEL_HEIGHT);

  setPixel(px, py);
}

function onMouseMoveCanvas(event: MouseEvent) {
  const x = event.offsetX;
  const y = event.offsetY;

  const px = Math.floor(x / EDITOR_PIXEL_WIDTH);
  const py = Math.floor(y / EDITOR_PIXEL_HEIGHT);

  updateHoverPosition(-1, -1);
  if (event.buttons === 0) {
    updateHoverPosition(px, py);
  } else if (event.buttons === 1) {
    setPixel(px, py);
  } else if (event.buttons === 2) {
    clearPixel(px, py);
  }
}

function updateHoverPosition(x: number, y: number) {
  hoverPosition.x = x;
  hoverPosition.y = y;
  updateCanvas();
}

function setPixel(x: number, y: number) {
  if (editorPixels[y]?.[x] !== undefined) {
    editorPixels[y][x] = selectedColorIndex;
    updateCanvas();
  }
}

function clearPixel(x: number, y: number) {
  if (editorPixels[y]?.[x] !== undefined) {
    editorPixels[y][x] = 0;
    updateCanvas();
  }
}

function updateCanvas() {
  if (!drawContext) return;
  drawContext.clearRect(0, 0, 512, 512);
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 8; y++) {
      const X = x * EDITOR_PIXEL_WIDTH;
      const Y = y * EDITOR_PIXEL_HEIGHT;
      const color = COLOR_PALETTE[editorPixels[y]?.[x] ?? 0] ?? '';

      drawContext.fillStyle = color;
      drawContext.fillRect(X, Y, EDITOR_PIXEL_WIDTH, EDITOR_PIXEL_HEIGHT);
    }
  }

  if (hoverPosition.x >= 0 && hoverPosition.y >= 0) {
    console.log(hoverPosition);
    const X = hoverPosition.x * EDITOR_PIXEL_WIDTH;
    const Y = hoverPosition.y * EDITOR_PIXEL_HEIGHT;
    const color = COLOR_PALETTE[selectedColorIndex] ?? '';

    drawContext.fillStyle = color;
    drawContext.fillRect(X, Y, EDITOR_PIXEL_WIDTH, EDITOR_PIXEL_HEIGHT);
  }
}

function setupColorSelector() {
  const colorSelector = document.querySelector('.color-selector');
  if (!colorSelector) return;
  const colorSelectorButtons = colorSelector.querySelectorAll('button');
  const colorSelectorCursor: HTMLDivElement | null = colorSelector.querySelector('.cursor');

  if (!colorSelectorCursor) return;
  for (let i = 0; i < colorSelectorButtons.length; i++) {
    const button = colorSelectorButtons[i];
    if (!button) continue;
    const color = COLOR_PALETTE[i] ?? '';
    button.style.backgroundColor = color;
    button.addEventListener('click', () => {
      if (drawContext) {
        selectedColorIndex = i;

        colorSelectorCursor.style.left = `${(i % 8) * 32}px`;
        colorSelectorCursor.style.top = `${Math.floor(i / 8) * 32}px`;
      } else {
        console.error('ERROR: The canvas draw context is not initialized yet');
      }
    });
  }
}
