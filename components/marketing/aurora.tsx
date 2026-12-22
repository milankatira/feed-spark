'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// A ribbon of light: a drifting band, streaked along its length, colored
// across its width from blue through white-hot to amber.
const FRAGMENT = `
precision highp float;
uniform vec2 r; uniform float t; uniform float day;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+4.)*.3+n(p*4.3+9.)*.15;}
vec3 ramp(float v){
  vec3 c=mix(vec3(.05,.16,.85),vec3(.16,.42,1.),smoothstep(0.,.3,v));
  c=mix(c,vec3(.42,.80,1.),smoothstep(.28,.52,v));
  c=mix(c,vec3(1.,.80,.56),smoothstep(.55,.74,v));
  return mix(c,vec3(1.,.40,.20),smoothstep(.74,1.,v));}
void main(){
  vec2 uv=gl_FragCoord.xy/r; float x=uv.x*min(r.x/r.y,2.4);
  float c=.47+.11*sin(x*1.35-t*.24)+.05*sin(x*3.1+t*.33);
  float w=.21+.10*sin(x*1.1+t*.19+1.2);
  float v=(uv.y-c)/w;
  float s=v+.42*sin(x*1.8+t*.27);
  float streak=.35+.95*fbm(vec2(s*8.,x*.75-t*.14));
  float body=smoothstep(1.05,.1,abs(v));
  vec3 hue=ramp(clamp(s*.5+.5,0.,1.));
  if(day>.5){
    // On white the ribbon is translucent color, not added light.
    float a=body*clamp(.25+.8*streak,0.,1.)*.9;
    gl_FragColor=vec4(mix(hue,vec3(1.),.08)*a,a);
    return;
  }
  vec3 col=hue*streak*body;
  col+=vec3(.08,.20,.75)*exp(-abs(v)*1.5)*.38;
  col+=(h(gl_FragCoord.xy+t)-.5)*.025*body;
  float a=clamp(max(col.r,max(col.g,col.b)),0.,1.);
  gl_FragColor=vec4(col,a);
}`;

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const resolution = gl.getUniformLocation(program, 'r');
  const time = gl.getUniformLocation(program, 't');
  const day = gl.getUniformLocation(program, 'day');

  return {
    draw(seconds: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(time, seconds);
      gl.uniform1f(
        day,
        document.documentElement.classList.contains('dark') ? 0 : 1
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** Decorative. Falls back to a still CSS gradient without WebGL. */
export function Aurora({
  className,
  offset = 0,
}: {
  className?: string;
  /** Starting point in the loop, so two ribbons on a page differ. */
  offset?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    // A canvas whose context was released can't be reused, so make one per run.
    const canvas = document.createElement('canvas');
    canvas.className = 'size-full';
    const renderer = createRenderer(canvas);
    if (!renderer) return;
    host.appendChild(canvas);
    host.dataset.live = '';

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let seconds = offset;
    let last = 0;

    const tick = (now: number) => {
      const elapsed = now - last;
      // The ribbon drifts slowly, so 30 frames a second is plenty.
      if (elapsed > 30) {
        seconds += Math.min(elapsed, 100) / 1000;
        last = now;
        renderer.draw(seconds);
      }
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([{ contentRect }]) => {
      // It is all soft gradients, so half resolution looks the same.
      canvas.width = Math.max(1, Math.round(contentRect.width / 2));
      canvas.height = Math.max(1, Math.round(contentRect.height / 2));
      renderer.draw(seconds);
    });
    resize.observe(host);

    // Repaint at once when the theme changes, even while standing still.
    const theme = new MutationObserver(() => renderer.draw(seconds));
    theme.observe(document.documentElement, { attributeFilter: ['class'] });

    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick);
    });
    visibility.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      theme.disconnect();
      renderer.destroy();
      canvas.remove();
      delete host.dataset.live;
    };
  }, [offset]);

  return (
    <div
      ref={hostRef}
      aria-hidden='true'
      className={cn('aurora pointer-events-none', className)}
    />
  );
}
