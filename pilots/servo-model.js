// Use the same geometry, shaft positions and gear ratios as the interactive SG90.
function servoModel(T){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  renderer.setSize(1920,876)
  const scene=new T.Scene(),root=new T.Group()
  const camera=new T.OrthographicCamera(-960,960,438,-438,1,4000)
  camera.position.z=1500
  scene.add(root,new T.HemisphereLight(0xffffff,0xcccccc,2.25))
  for(const [x,y,z,intensity] of [[-2,4,5,1.55],[4,-2,1,1.2],[1,1,-4,2]]){
    const light=new T.DirectionalLight(0xffffff,intensity)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const metal=0xbcbcbc,black=0x252525
  const shell=[],inside=[]
  let group=shell
  function mesh(shape,x,y,z,color){
    const m=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness:.43,metalness:color===metal?.55:.12}))
    m.position.set(x-168,225-y,z-105)
    if(group)group.push(m)
    // The film routes the cable to a moving contact diagram instead.
    if(shape.type!=='TubeGeometry'&&!(y>=340&&z<0))root.add(m)
    return m
  }
  function box(x,y,z,w,h,d,color=black){
    return mesh(new T.BoxGeometry(w,h,d),x,y,z,color)
  }
  function rod(x,y,z,r,h,color){
    const m=mesh(new T.CylinderGeometry(r,r,h,48),x,y,z,color)
    m.rotation.x=Math.PI/2
    return m
  }
  function print(text,x,y,z,w,h){
    const el=document.createElement('canvas')
    el.width=512;el.height=144
    const ctx=el.getContext('2d')
    ctx.fillStyle='white';ctx.font='bold 124px sans-serif';ctx.textAlign='center'
    ctx.fillText(text,256,116,494)
    const m=mesh(new T.PlaneGeometry(w,h),x,y,z,0xffffff)
    m.material.map=new T.CanvasTexture(el)
    m.material.transparent=true
    return m
  }
  function xray(description,build){
    group=inside
    build(()=>{})
    group=null
  }
  const update=newHardwareShape('servo',{T,mesh,box,rod,metal,black,print,xray,label:()=>{}})
  group=shell
  const face=print('SG90',213,280,-29,112,36)
  face.rotation.x=Math.PI/2
  let previous=''
  return function(x,y,scale,tilt,yaw,angle,cut){
    const key=[x,y,scale,tilt,yaw,angle,cut].join(',')
    if(key!==previous){
      root.position.set(x-960,438-y,0)
      root.rotation.set(-tilt,yaw,0,'XYZ')
      root.scale.setScalar(scale)
      update({angle})
      for(const m of shell){
        m.material.transparent=true
        m.material.opacity=m.material.map?1-cut:1-.932*cut
        m.material.depthWrite=cut===0
        m.visible=cut<.995
      }
      for(const m of inside)m.visible=cut>0
      renderer.render(scene,camera)
      previous=key
    }
    function project(u,v,z){
      const p=new T.Vector3(u,-v,z-105).applyMatrix4(root.matrixWorld).project(camera)
      return [960+960*p.x,438-438*p.y]
    }
    return {image:renderer.domElement,project}
  }
}
