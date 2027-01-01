// Outback: getting the graphics card ready to do some sums on a picture. relight.js and the shed's draw-light.js each have sums of their own and both start here.
P.parts.look.card = (light) => {
  const { K } = light;

  // sums: what it works out for every dot, in the card's own language. pictures: the names of the pictures it's given (a * after one: blend between its dots). names: the other things it's told. flip: the pictures are upside down to it.
  // Gives back { card, gl, where, lost() }, or null if this computer can't
  K.card = ({ say, sums, pictures, names, flip, w = 1, h = 1 }) => {
    try {
      const card = document.createElement('canvas');
      card.width = w;
      card.height = h;
      const gl = card.getContext('webgl', { alpha: false, antialias: false, depth: false, failIfMajorPerformanceCaveat: true });
      if (!gl) return null;
      const run = gl.createProgram();
      for (const [k, s] of [
        [gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'],
        [gl.FRAGMENT_SHADER, sums],
      ]) {
        const q = gl.createShader(k);
        gl.shaderSource(q, s);
        gl.compileShader(q);
        if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) {
          console.warn(say + ': ' + gl.getShaderInfoLog(q));
          return null;
        }
        gl.attachShader(run, q);
      }
      gl.linkProgram(run);
      if (!gl.getProgramParameter(run, gl.LINK_STATUS)) return null;
      gl.useProgram(run);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(run, 'a');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.pixelStorei(flip ? gl.UNPACK_FLIP_Y_WEBGL : gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      pictures.forEach((name, n) => {
        const blend = name.endsWith('*') ? gl.LINEAR : gl.NEAREST;
        gl.activeTexture(gl.TEXTURE0 + n);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, blend);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.uniform1i(gl.getUniformLocation(run, name.replace('*', '')), n);
      });
      return {
        card,
        gl,
        where: Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(run, k)])),
        // the computer can take the card away at any moment (it does when it goes to sleep)
        lost: () => gl.isContextLost(),
      };
    } catch (e) {
      console.warn(say + ': ' + e.message);
      return null;
    }
  };
};
