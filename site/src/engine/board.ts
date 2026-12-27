import {BOARD, CORNER, FAR, PAINT_FRAGMENT, PAINT_VERTEX, SIDE_FRAGMENT, SIDE_VERTEX} from './board-shaders.ts';
import {GEL} from './colour.ts';
import type {ReliefSurface} from './relief.ts';

const RISE = 4.4, // px that one unit of thickness stands up
  TALLEST = 60, // px, more than any paint stands up
  ANGLE = (28 * Math.PI) / 180, // of the view, from straight above
  COS = Math.cos(ANGLE),
  SIN = Math.sin(ANGLE),
  STEP = 2, // px between the points of the mesh
  FREE = 8, // px free around the board in the picture
  SHARPEST = 2.5; // canvas px per screen px at most: more costs time and shows nothing

/* What browsers call drawing without a graphics processor. Not every browser refuses it when asked to. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const rendererName = (gl: WebGL2RenderingContext) => {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
};

/* Draws a ReliefSurface as a solid board with the paint standing on it, lit from a window at the back left. The graphics
   processor draws it with WebGL 2. The paint itself stays in the surface, so a brush does the same in any view.
   Flat paint keeps exactly its own colour, apart from the lightest ones, so that mixes can be judged. */
export class Board {
  readonly element: HTMLCanvasElement;
  readonly width: number; // the picture, in the units of locate()
  height: number;
  onRestore = () => {}; // the graphics processor lost the picture and is ready again: draw
  #surface: ReliefSurface;
  #gl: WebGL2RenderingContext;
  #parts: {program: WebGLProgram; shape: WebGLVertexArrayObject; draw: () => void}[] = [];
  #sent: Float32Array; // working space for the paint on its way to the graphics processor
  #zoom = 1; // picture units per px of the board, at its middle
  #middle = 0; // the height of the board's middle above that of the picture, before zooming
  #stale = true; // must be drawn even if the paint is the same

  /** The board, or null where WebGL 2 is missing or would be slow because it runs without a graphics processor. */
  static for(surface: ReliefSurface): Board | null {
    const element = document.createElement('canvas'),
      gl = element.getContext('webgl2', {failIfMajorPerformanceCaveat: true});
    if (!gl || SOFTWARE.test(rendererName(gl))) return null;
    try {
      return new Board(surface, element, gl);
    } catch (e) {
      console.warn('The palette is drawn without 3D.', e);
      return null;
    }
  }

  private constructor(surface: ReliefSurface, element: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.element = element;
    this.width = surface.width;
    this.height = surface.height;
    this.#surface = surface;
    this.#gl = gl;
    this.#sent = new Float32Array(surface.width * surface.height * 4);
    this.#setUp();
    element.addEventListener('webglcontextlost', e => e.preventDefault()); // or it would never come back
    element.addEventListener('webglcontextrestored', () => {
      this.#setUp();
      this.onRestore();
    });
  }

  /** Fits the board into a box of the page, in screen px. */
  resize(width: number, height: number, ratio: number) {
    if (!width || !height) return;
    const scale = Math.min(ratio, SHARPEST),
      {width: w, height: h} = this.#surface;
    this.element.width = Math.round(width * scale);
    this.element.height = Math.round(height * scale);
    this.height = (this.width * height) / width;
    const right = this.#flat(w, h, -BOARD)[0] + FREE,
      top = this.#flat(0, 0, 0)[1] + FREE + 10, // the piles at the back stand up
      bottom = this.#flat(0, h, -BOARD)[1] - FREE;
    this.#zoom = Math.min(this.width / (2 * right), this.height / (top - bottom));
    this.#middle = (top + bottom) / 2;
    this.#stale = true;
  }

  /** A point of the board, seen from the eye: right and up from the middle. */
  #flat(x: number, y: number, z: number) {
    const X = x - this.#surface.width / 2,
      Y = y - this.#surface.height / 2,
      f = FAR / (FAR - Y * SIN - z * COS);
    return [X * f, (z * SIN - Y * COS) * f];
  }

  #height(x: number, y: number) {
    const {width: w, height: h, thick} = this.#surface,
      X = Math.round(x),
      Y = Math.round(y);
    return X < 0 || Y < 0 || X >= w || Y >= h ? 0 : thick[Y * w + X] * RISE;
  }

  /** Where in the picture a point of the board is. @param z px above the board */
  place(x: number, y: number, z = 0): [number, number] {
    const [right, up] = this.#flat(x, y, z);
    return [this.width / 2 + right * this.#zoom, this.height / 2 - (up - this.#middle) * this.#zoom];
  }

  /** The paint that shows at a point of the picture, so that the brush meets what it appears to touch. */
  locate(x: number, y: number): [number, number] {
    const right = (x - this.width / 2) / this.#zoom,
      up = this.#middle + (this.height / 2 - y) / this.#zoom;
    let X = 0,
      Y = 0;
    // from the eye down to the board, until there is paint
    for (let z = TALLEST; z >= 0; z--) {
      const y0 = (FAR * z * SIN - up * (FAR - z * COS)) / (FAR * COS - up * SIN);
      X = (right * (FAR - y0 * SIN - z * COS)) / FAR + this.#surface.width / 2;
      Y = y0 + this.#surface.height / 2;
      if (this.#height(X, Y) >= z) break;
    }
    return [X, Y];
  }

  lean(x: number, y: number): [number, number, number, number] {
    const [X, Y] = this.locate(x, y),
      z = this.#height(X, Y),
      [ax, ay] = this.place(X, Y, z),
      [bx, by] = this.place(X + 1, Y, z),
      [cx, cy] = this.place(X, Y + 1, z);
    return [bx - ax, by - ay, cx - ax, cy - ay];
  }

  render() {
    const gl = this.#gl;
    if ((!this.#surface.dirty && !this.#stale) || gl.isContextLost()) return;
    this.#send();
    this.#stale = false;
    const {width, height} = this.element;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const {program, shape, draw} of this.#parts) {
      gl.useProgram(program);
      gl.uniform3f(gl.getUniformLocation(program, 'view'), (2 * this.#zoom) / this.width, (2 * this.#zoom) / this.height, this.#middle);
      gl.bindVertexArray(shape);
      draw();
    }
  }

  /** Sends the paint that changed: its colour, and its thickness averaged with its neighbours, as wet paint levels a little. */
  #send() {
    const {width: w, height: h, colour, thick, dirty} = this.#surface,
      gl = this.#gl;
    if (!dirty) return;
    this.#surface.dirty = null;
    const x0 = Math.max(0, dirty[0] - 1),
      y0 = Math.max(0, dirty[1] - 1),
      x1 = Math.min(w, dirty[2] + 1),
      y1 = Math.min(h, dirty[3] + 1),
      out = this.#sent;
    let o = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0, i = y * w + x0; x < x1; x++, i++, o += 4) {
        const l = x ? -1 : 0,
          r = x < w - 1 ? 1 : 0,
          u = y ? -w : 0,
          d = y < h - 1 ? w : 0,
          sides = thick[i + l] + thick[i + r] + thick[i + u] + thick[i + d],
          corners = thick[i + l + u] + thick[i + r + u] + thick[i + l + d] + thick[i + r + d];
        const clear = this.#surface.mediumAt(i);
        out[o] = colour[i * 3] + GEL[0] * clear;
        out[o + 1] = colour[i * 3 + 1] + GEL[1] * clear;
        out[o + 2] = colour[i * 3 + 2] + GEL[2] * clear;
        out[o + 3] = (thick[i] * 4 + sides * 2 + corners) / 16;
      }
    gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, x1 - x0, y1 - y0, gl.RGBA, gl.FLOAT, out.subarray(0, o));
  }

  /** Gives the graphics processor everything that does not change. */
  #setUp() {
    const gl = this.#gl,
      {width: w, height: h} = this.#surface,
      paint = this.#program(PAINT_VERTEX, PAINT_FRAGMENT),
      side = this.#program(SIDE_VERTEX, SIDE_FRAGMENT);

    const columns = w / STEP + 1,
      rows = h / STEP + 1,
      points = new Float32Array(columns * rows * 2),
      faces = new Uint32Array((columns - 1) * (rows - 1) * 6);
    for (let i = 0; i < columns * rows; i++) points.set([(i % columns) * STEP, Math.floor(i / columns) * STEP], i * 2);
    for (let y = 0, i = 0; y < rows - 1; y++)
      for (let x = 0; x < columns - 1; x++, i += 6) {
        const a = y * columns + x,
          b = a + columns;
        faces.set([a, b, a + 1, a + 1, b, b + 1], i);
      }

    // the side: at every step around the board a point above and one below, with the direction it faces
    const around: number[] = [],
      steps = 96,
      radius = CORNER - 1.3; // a little inside the edge of the top, which is drawn soft
    for (let i = 0; i <= steps; i++) {
      const a = (((i % steps) + 0.001) / steps) * Math.PI * 2,
        nx = Math.cos(a),
        ny = Math.sin(a),
        point = [(nx > 0 ? w - CORNER : CORNER) + nx * radius, (ny > 0 ? h - CORNER : CORNER) + ny * radius, nx, ny];
      around.push(...point, ...point);
    }

    this.#parts = [
      {
        program: side,
        shape: this.#shape(side, new Float32Array(around), 4),
        draw: () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, around.length / 4),
      },
      {
        program: paint,
        shape: this.#shape(paint, points, 2, faces),
        draw: () => gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_INT, 0),
      },
    ];
    for (const {program} of this.#parts) {
      const at = (name: string) => gl.getUniformLocation(program, name);
      gl.useProgram(program);
      gl.uniform2f(at('size'), w, h);
      gl.uniform1f(at('rise'), RISE);
      gl.uniform2f(at('tilt'), COS, SIN);
      gl.uniform3fv(at('board'), this.#surface.ground);
    }

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const size of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, size, gl.LINEAR);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.#surface.redrawAll();
  }

  #program(vertex: string, fragment: string) {
    const gl = this.#gl,
      program = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'program');
    return program;
  }

  /** @param size numbers per point   @param faces which points make each triangle */
  #shape(program: WebGLProgram, points: Float32Array<ArrayBuffer>, size: number, faces?: Uint32Array<ArrayBuffer>) {
    const gl = this.#gl,
      shape = gl.createVertexArray(),
      at = gl.getAttribLocation(program, 'at');
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
    if (faces) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return shape;
  }
}
