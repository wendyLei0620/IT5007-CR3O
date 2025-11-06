import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, PerspectiveCamera } from '@react-three/drei';

function Model() {
  const { scene } = useGLTF('/new_model.glb');
  
  return (
    <primitive 
      object={scene} 
      scale={1.5}
      position={[0, -1, 0]}
    />
  );
}

const Model3D: React.FC = () => {
  return (
    <div className="w-full h-full">
      <Canvas
        style={{ background: 'transparent' }}
        gl={{ alpha: true, antialias: true }}
      >
        <Suspense fallback={null}>
          {/* 相机设置 */}
          <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
          
          {/* 灯光 */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <directionalLight position={[-10, -10, -5]} intensity={0.5} />
          <pointLight position={[0, 10, 0]} intensity={0.8} />
          
          {/* 环境贴图 */}
          <Environment preset="city" />
          
          {/* 3D 模型 */}
          <Model />
          
          {/* 交互控制 */}
          <OrbitControls 
            enableZoom={true}
            enablePan={false}
            minDistance={2}
            maxDistance={10}
            autoRotate={true}
            autoRotateSpeed={0.5}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Model3D;
