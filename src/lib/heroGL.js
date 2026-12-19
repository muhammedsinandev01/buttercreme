/*
 * Relights a photograph. The brightness of the chocolate strands is read as height,
 * and a small warm lamp travels over them, so the real ganache glints as it would
 * on a turntable. One full-screen quad, no 3D library needed.
 */
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D tex; uniform vec2 res; uniform float dpr; uniform vec3 photo;
uniform vec2 lamp; uniform float relight; uniform vec3 bg; uniform float shade; uniform vec2 size;
out vec4 o;
float lum(vec2 uv,float l){ return dot(textureLod(tex,uv,l).rgb, vec3(.299,.587,.114)); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y)/dpr;
  vec2 ph = vec2(photo.z, photo.z*size.y/size.x);
  vec2 uv = (px-photo.xy)/ph;
  vec3 col = bg;
  vec2 suv = uv - vec2(.035,.05);
  if(suv.x>0.&&suv.x<1.&&suv.y>0.&&suv.y<1.) col *= 1.-.42*textureLod(tex,suv,6.).a*smoothstep(1.,.5,relight);
  if(uv.x>=0.&&uv.x<=1.&&uv.y>=0.&&uv.y<=1.){
    vec4 c = texture(tex,uv);
    float l0 = max(0., log2(size.x/(photo.z*dpr)));
    float lod = l0+1.6;
    vec2 e = vec2(exp2(lod))/size;
    float gx = lum(uv+vec2(e.x,0.),lod)-lum(uv-vec2(e.x,0.),lod);
    float gy = lum(uv+vec2(0.,e.y),lod)-lum(uv-vec2(0.,e.y),lod);
    vec3 n = normalize(vec3(-gx*5.,-gy*5.,1.));
    float reach = min(res.x,res.y)/dpr;
    vec3 L = vec3((lamp-px)/reach, .42);
    float fall = 1./(1.+dot(L.xy,L.xy)*2.6);
    L = normalize(L);
    vec3 H = normalize(L+vec3(0.,0.,1.));
    float lu = dot(c.rgb,vec3(.299,.587,.114));
    vec2 t = (uv-vec2(.4745,.45))*vec2(1.,size.y/size.x);
    float choc = smoothstep(.335,.27,length(t))*smoothstep(.62,.2,lu);
    float spec = pow(max(dot(n,H),0.),46.)*choc*fall;
    float diff = max(dot(n,L),0.)*fall;
    vec3 lit = c.rgb*(.5+1.02*diff) + vec3(1.,.82,.6)*spec*(.05+lu*1.15)*c.a;
    vec3 ph0 = mix(c.rgb*1.04, lit, relight);
    col = ph0 + col*(1.-c.a);
  }
  float y = px.y*dpr/res.y;
  col *= 1.-shade*(smoothstep(.38,1.,y)*.62+smoothstep(.22,0.,y)*.4);
  o = vec4(col,1.);
}`

export async function createHeroGL(canvas, src, size) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const sh = (type, s) => {
    const x = gl.createShader(type)
    gl.shaderSource(x, s)
    gl.compileShader(x)
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x))
    return x
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const u = Object.fromEntries(
    ['res', 'dpr', 'photo', 'lamp', 'relight', 'bg', 'shade', 'size'].map((n) => [n, gl.getUniformLocation(prog, n)]),
  )
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(prog, 0, 'p')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)

  const img = new Image()
  img.decoding = 'async'
  img.src = src
  await img.decode()
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.uniform2f(u.size, size[0], size[1])

  let dpr = 1
  return {
    resize(w, h) {
      dpr = Math.min(window.devicePixelRatio || 1, w < 800 ? 2 : 1.6)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    },
    draw({ photo, lamp, relight, bg, shade }) {
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform1f(u.dpr, dpr)
      gl.uniform3f(u.photo, photo.x, photo.y, photo.w)
      gl.uniform2f(u.lamp, lamp.x, lamp.y)
      gl.uniform1f(u.relight, relight)
      gl.uniform1f(u.shade, shade)
      gl.uniform3f(u.bg, bg[0] / 255, bg[1] / 255, bg[2] / 255)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
