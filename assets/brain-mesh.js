/* Personal 5T MRI multi-module brain geometry (FastSurfer 0.7mm + T2 reconstruction).
   See brain/README.md. Visual pathway & deep nuclei rendered with native WebGL. */
(() => {
'use strict';
const source = new URL('brain/human-brain-modules.json.gz', document.currentScript.src);

const hexToRgb = hex => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const decodeBrainPart = part => {
  const n = part.v.length, vertices = new Float32Array(n), acc = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    acc[i % 3] += part.v[i];
    vertices[i] = acc[i % 3] / 10;
  }
  const faces = new Uint16Array(part.f.length);
  let last = 0;
  for (let i = 0; i < faces.length; i++) {
    last += part.f[i];
    faces[i] = last;
  }
  const normals = new Float32Array(n);
  for (let i = 0; i < faces.length; i += 3) {
    const a = faces[i] * 3, b = faces[i + 1] * 3, c = faces[i + 2] * 3;
    const ux = vertices[b] - vertices[a], uy = vertices[b + 1] - vertices[a + 1], uz = vertices[b + 2] - vertices[a + 2];
    const vx = vertices[c] - vertices[a], vy = vertices[c + 1] - vertices[a + 1], vz = vertices[c + 2] - vertices[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) {
      normals[k] += nx;
      normals[k + 1] += ny;
      normals[k + 2] += nz;
    }
  }
  for (let i = 0; i < n; i += 3) {
    const l = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= l;
    normals[i + 1] /= l;
    normals[i + 2] /= l;
  }
  return {
    name: part.name,
    group: part.group,
    role: part.role,
    color: hexToRgb(part.color),
    hex: part.color,
    alpha: part.alpha,
    center: part.center,
    vertices,
    normals,
    faces
  };
};

class BrainMesh {
  constructor(onReady) {
    this.canvas = document.createElement('canvas');
    this.gl = this.canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    this.ready = false;
    if (!this.gl) return;
    this.canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.ready = false;
      onReady();
    });
    this.canvas.addEventListener('webglcontextrestored', () => this.load(onReady));
    this.load(onReady);
  }

  async load(onReady) {
    try {
      const gl = this.gl;
      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        return s;
      };
      const vert = compile(gl.VERTEX_SHADER, `
        precision mediump float;
        attribute vec3 position, normal;
        uniform mat3 rotation;
        uniform vec2 scale, offset;
        uniform float time, stimulus;
        varying float diff, spec, rim, activity;
        void main() {
          vec3 p = (position - vec3(0., 8., -6.)) / 102.;
          vec3 v = rotation * p;
          vec3 n = normalize(rotation * normal);
          float wave = sin(p.y * 4.5 - time * 1.15);
          float response = exp(-pow((distance(p, vec3(0., .35, -.15)) - stimulus * .55) / .18, 2.)) * exp(-stimulus * .35);
          activity = clamp(pow(max(0., wave), 8.) * .42 + response, 0., 1.);
          vec3 ldir = normalize(vec3(-.38, -.52, .85));
          vec3 ldir2 = normalize(vec3(.55, .45, .35));
          diff = .26 + .62 * max(0., dot(n, ldir)) + .22 * max(0., dot(n, ldir2));
          vec3 h = normalize(ldir + vec3(0., 0., 1.));
          spec = pow(max(0., dot(n, h)), 28.) * .38;
          rim = pow(1.0 - min(1.0, abs(n.z)), 2.2);
          gl_Position = vec4(v.xy * scale + offset, -v.z * .42, 1.);
        }`);
      const frag = compile(gl.FRAGMENT_SHADER, `
        precision mediump float;
        uniform vec3 color;
        uniform float alpha, emissive, rimBoost;
        varying float diff, spec, rim, activity;
        void main() {
          vec3 base = color * diff + vec3(1., .97, .9) * spec;
          vec3 glow = mix(base, mix(color, vec3(1., .95, .75), .55), activity * .45 + emissive);
          vec3 finalCol = glow + color * rim * rimBoost;
          float a = clamp(alpha + rim * rimBoost * .28, 0., 1.);
          gl_FragColor = vec4(finalCol, a);
        }`);
      const p = gl.createProgram();
      gl.attachShader(p, vert);
      gl.attachShader(p, frag);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      this.program = p;
      this.uniforms = {};
      for (const k of ['rotation', 'scale', 'offset', 'time', 'stimulus', 'color', 'alpha', 'emissive', 'rimBoost']) {
        this.uniforms[k] = gl.getUniformLocation(p, k);
      }
      this.attributes = {
        position: gl.getAttribLocation(p, 'position'),
        normal: gl.getAttribLocation(p, 'normal')
      };

      const response = await fetch(source);
      if (!response.ok) throw Error('Brain geometry unavailable');
      const ds = new DecompressionStream('gzip');
      const ab = await new Response(response.body.pipeThrough(ds)).arrayBuffer();
      const raw = JSON.parse(new TextDecoder().decode(ab));
      const data = raw.parts.map(decodeBrainPart);

      const buffer = (target, array) => {
        const b = gl.createBuffer();
        gl.bindBuffer(target, b);
        gl.bufferData(target, array, gl.STATIC_DRAW);
        return b;
      };
      this.parts = data.map(part => ({
        name: part.name,
        group: part.group,
        role: part.role,
        color: part.color,
        hex: part.hex,
        alpha: part.alpha,
        center: part.center,
        position: buffer(gl.ARRAY_BUFFER, part.vertices),
        normal: buffer(gl.ARRAY_BUFFER, part.normals),
        faces: buffer(gl.ELEMENT_ARRAY_BUFFER, part.faces),
        faceCount: part.faces.length
      }));
      this.ready = true;
      onReady();
    } catch (error) {
      this.ready = false;
      console.warn('Brain surface fallback:', error.message);
      onReady();
    }
  }

  draw(ctx, w, h, time, rx, ry, depthMix, stimulus) {
    if (!this.ready) return false;
    const gl = this.gl, u = this.uniforms, mobile = w < 721, dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    const a = .36 + Math.sin(time * .14) * .11 + rx * .75;
    const e = .18 + ry * .48;
    const sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e);
    const rotation = [sa, -ca * se, -ca * ce, -ca, -sa * se, -sa * ce, 0, -ce, se];
    const size = mobile ? Math.min(w * .48, h * .255) : Math.min(w * .33, h * .42);
    const cx = mobile ? w * .5 : w * .68, cy = mobile ? h * .57 : h * .46;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniformMatrix3fv(u.rotation, false, rotation);
    gl.uniform2f(u.scale, size * 2 / w, -size * 2 / h);
    gl.uniform2f(u.offset, cx * 2 / w - 1, 1 - cy * 2 / h);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.stimulus, stimulus);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const bind = part => {
      for (const name of ['position', 'normal']) {
        gl.bindBuffer(gl.ARRAY_BUFFER, part[name]);
        gl.enableVertexAttribArray(this.attributes[name]);
        gl.vertexAttribPointer(this.attributes[name], 3, gl.FLOAT, false, 0, 0);
      }
    };

    const renderPart = (part, alpha, emissive, rimBoost) => {
      bind(part);
      gl.uniform3fv(u.color, part.color);
      gl.uniform1f(u.alpha, alpha);
      gl.uniform1f(u.emissive, emissive);
      gl.uniform1f(u.rimBoost, rimBoost);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, part.faces);
      gl.drawElements(gl.TRIANGLES, part.faceCount, gl.UNSIGNED_SHORT, 0);
    };

    const mix = Math.max(0, Math.min(1, depthMix));

    // Pass 1: Opaque/core deep nuclei & visual pathway
    gl.depthMask(true);
    this.parts.filter(p => p.role === 'core' || p.role === 'anchor').forEach(p => {
      const em = p.role === 'anchor' ? 0.42 : (p.name === 'retina' || p.name === 'optic-pathway' ? 0.25 : 0.08);
      renderPart(p, p.alpha, em, 0.35);
    });

    // Pass 2: Smooth translucent cerebellum & brainstem
    gl.depthMask(false);
    this.parts.filter(p => p.role === 'hindbrain').forEach(p => {
      renderPart(p, p.alpha * (1.0 - mix * 0.15), 0.04, 0.42);
    });

    // Pass 3: Translucent eyeballs (showing retina inside)
    this.parts.filter(p => p.role === 'glass').forEach(p => {
      renderPart(p, p.alpha, 0.06, 0.72);
    });

    // Pass 4: Delicate lobe-tinted cortical glass shell
    const ctxScale = 1.0 - mix * 0.42;
    this.parts.filter(p => p.role === 'cortex').forEach(p => {
      renderPart(p, p.alpha * ctxScale, 0.02, 0.55 * ctxScale);
    });
    gl.depthMask(true);

    ctx.save();
    ctx.drawImage(this.canvas, 0, 0, w, h);
    this.labels(ctx, rotation, size, cx, cy, mobile, mix);
    ctx.restore();
    return true;
  }

  labels(c, r, size, cx, cy, mobile, mix) {
    const labels = [
      ['眼球与视网膜', [-29.5, 79.5, -28.2], -1, -.66, '#7DD3FC'],
      ['视神经 · 视交叉', [0.2, 24.8, -21.7], -1, -.33, '#FACC15'],
      ['纹状体 · NAc', [-12.2, 26.3, 6.0], -1, .00, '#38BDF8'],
      ['海马 · 杏仁核', [-23.1, 0.6, -18.3], -1, .33, '#F59E0B'],
      ['内嗅皮层', [-21.2, 17.3, -35.0], -1, .66, '#EC4899'],
      ['丘脑 · LGN · MGN', [12.8, 2.8, -1.0], 1, -.62, '#34D399'],
      ['松果体 · SCN', [-0.5, -10.7, -7.1], 1, -.20, '#FDE047'],
      ['下丘脑 · 垂体', [0.7, 20.0, -22.0], 1, .22, '#FB923C'],
      ['小脑 · 脑干', [5.0, -24.0, -38.0], 1, .64, '#7AA2D4']
    ];
    c.save();
    c.globalAlpha = mobile ? Math.max(0.55, mix) : 0.72 + 0.28 * mix;
    c.font = `${mobile ? 9 : 11}px -apple-system,"LXGWWenKai",sans-serif`;
    c.lineWidth = .75;
    for (const [text, p, side, row, dotColor] of labels) {
      const v = [p[0] / 102, (p[1] - 8) / 102, (p[2] + 6) / 102];
      const x = cx + size * (r[0] * v[0] + r[3] * v[1] + r[6] * v[2]);
      const y = cy + size * (r[1] * v[0] + r[4] * v[1] + r[7] * v[2]);
      const tx = cx + size * side * (mobile ? .84 : .94);
      const ty = cy + size * row;
      c.strokeStyle = 'rgba(214,228,200,.36)';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(tx - side * 14, ty);
      c.lineTo(tx, ty);
      c.stroke();
      c.fillStyle = dotColor;
      c.beginPath();
      c.arc(x, y, 2.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e6efe0';
      c.textAlign = side < 0 ? 'left' : 'right';
      c.fillText(text, tx, ty - 6);
    }
    c.restore();
  }
}
window.BrainMesh = BrainMesh;
})();
