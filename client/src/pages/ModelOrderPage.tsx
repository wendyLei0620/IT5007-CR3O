import { HexColorPicker } from "react-colorful";
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { Toast } from '../components/Toast';
import { useCart, extractTitleFromFilename } from '../context/CartContext';

//import { blob } from "stream/consumers";

const ModelOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [price, setPrice] = useState<number | null>(null);
  const [material, setMaterial] = useState('PLA');
  const [color, setColor] = useState('#FFFFFF');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [uploadedFilename, setUploadedFilename] = useState<string>('');
  const [gcodePath, setGcodePath] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('info');
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Mesh | null>(null);

  // Initialize Three.js scene only when model is loaded
  useEffect(() => {
    if (!canvasRef.current || !modelLoaded) return;

    // Clear any existing canvas
    while (canvasRef.current.firstChild) {
      canvasRef.current.removeChild(canvasRef.current.firstChild);
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;

    const width = canvasRef.current.clientWidth || 800;
    const height = canvasRef.current.clientHeight || 600;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(5, 5, 5);  // 改为对角线位置以获得更好的初始视角
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    canvasRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 改进光源设置 - 使用更好的照明方案
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.7);
    directionalLight.position.set(10, 10, 10);  // 更远的光源位置
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // 添加补光
    const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
    backLight.position.set(-5, -5, -5);
    scene.add(backLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = false;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableRotate = true;
    
    // 关键改动：不固定target，让它自动适应模型
    if (modelRef.current) {
      const box = new THREE.Box3().setFromObject(modelRef.current);
      const center = box.getCenter(new THREE.Vector3());
      controls.target.copy(center);
      
      // 根据模型大小调整初始相机距离
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const fov = camera.fov * (Math.PI / 180);
      let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
      cameraZ *= 1.5;
      
      camera.position.set(cameraZ, cameraZ, cameraZ);
      camera.lookAt(center);
    }
    
    controls.autoRotateSpeed = 0;
    controls.update();
    controlsRef.current = controls;

    // 移除GridHelper，只显示纯空间
    // const gridHelper = new THREE.GridHelper(10, 10, 0x444444, 0x222222);
    // scene.add(gridHelper);

    if (modelRef.current) {
      scene.add(modelRef.current);
    }

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!canvasRef.current || !cameraRef.current || !rendererRef.current) return;
      const w = canvasRef.current.clientWidth;
      const h = canvasRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (canvasRef.current && rendererRef.current?.domElement && canvasRef.current.contains(rendererRef.current.domElement)) {
        canvasRef.current.removeChild(rendererRef.current.domElement);
      }
    };
  }, [modelLoaded]);

  // Load model when file is selected
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.stl')) {
      setError('Only STL files are supported. Please upload a .stl file');
      return;
    }

    setModelFile(file);
    setError('');
    setLoading(true);
    setPrice(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      if (!event.target?.result) return;

      const loader = new STLLoader();
      // event.target.result is ArrayBuffer because we call readAsArrayBuffer below
      const geometry = loader.parse(event.target.result as ArrayBuffer);
      geometry.center();

      const mat = new THREE.MeshPhongMaterial({
        color: new THREE.Color(color),
        specular: 0x111111,
        shininess: 200,
      });
      const mesh = new THREE.Mesh(geometry, mat);
      
      // 只做缩放，不改变位置
      const box = new THREE.Box3().setFromObject(mesh);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = 3 / maxDim;
      mesh.scale.multiplyScalar(scale);

      modelRef.current = mesh as any;

      setModelLoaded(true);
      setLoading(false);

      setTimeout(() => {
        if (sceneRef.current && modelRef.current) {
          // remove previous meshes (keep only lights)
          sceneRef.current.children = sceneRef.current.children.filter(child => 
            child instanceof THREE.Light
          );
          sceneRef.current.add(modelRef.current);
        }
      }, 100);
    };

    reader.readAsArrayBuffer(file);
  };

  // Update model color
  useEffect(() => {
    if (modelRef.current && modelRef.current instanceof THREE.Mesh) {
      (modelRef.current.material as THREE.MeshPhongMaterial).color.set(color);
    }
  }, [color]);

  // Reset added-to-cart flag when model or key options change
  useEffect(() => {
    setIsAddedToCart(false);
  }, [modelFile, price, material, color, quantity]);

  const handleAddToCart = async () => {
    if (!modelFile || price === null) {
      setError('Please upload a model and estimate price first');
      return;
    }

    setLoading(true);
    try {
      // 1. 截图模型canvas
      const canvas = rendererRef.current?.domElement;
      if (!canvas) {
        setError('Failed to capture model screenshot');
        setLoading(false);
        return;
      }

      // ← 强制渲染一帧
      if (sceneRef.current && cameraRef.current && rendererRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      const thumbnailDataUrl = canvas.toDataURL('image/png');

      // 2. 将Data URL转换为Blob（二进制）
      const blob = await fetch(thumbnailDataUrl).then(r => r.blob());

      // 3. 创建FormData并添加所有数据
      const formData = new FormData();
      formData.append('thumbnail', blob); // 二进制截图
      formData.append('material', material);
      formData.append('color', color);
      formData.append('quantity', quantity.toString());
      formData.append('price', (price * quantity).toString());
      
      console.log('🚀 [handleAddToCart] About to add to cart:');
      console.log('  uploadedFilename:', uploadedFilename);
      console.log('  gcodePath:', gcodePath);
      console.log('  material:', material);
      console.log('  color:', color);
      console.log('  price:', price);
      console.log('  quantity:', quantity);

      // 添加文件名和 gcode 路径（指向后端已有的文件）
      if (modelFile.name) {
        formData.append('name', modelFile.name);
        console.log('✅ Added name to formData:', modelFile.name);
      } else {
        console.log('⚠️  uploadedFilename is empty! NOT sending name field');
      }
      
      if (gcodePath) {
        formData.append('gcodeLocalName', gcodePath);
        console.log('✅ Added gcodeLocalName to formData:', gcodePath);
      } else {
        console.log('⚠️  gcodePath is empty! NOT sending gcodeLocalName field');
      }

      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // 后端返回的商品数据，添加到本地购物车
        if (data.item) {
          // 后端返回完整的商品对象
          // 优先使用 gcodeLocalName（用户上传的原始文件名），然后是 name，最后是默认值
          const fileName = modelFile.name || uploadedFilename || data.item.name || '3D Print';
          const limitedName = extractTitleFromFilename(fileName);
          
          addItem({
            id: data.item.id || Date.now().toString(),
            title: limitedName,
            price: price,
            thumbnail: data.item.thumbnail || thumbnailDataUrl, // 优先使用后端返回的，否则使用本地截图
            material: material,
            color: color,
            name: uploadedFilename,
            gcodeLocalName: gcodePath || data.item.gcodeLocalName,
          }, quantity);
        } else {
          // 后端没有返回商品对象，自己构造一个
          addItem({
            id: Date.now().toString(),
            title: extractTitleFromFilename(modelFile.name),
            price: price,
            thumbnail: thumbnailDataUrl, // 使用本地截图作为缩略图
            material: material,
            color: color,
            name: uploadedFilename,
            gcodeLocalName: gcodePath,
          }, quantity);
        }
        
        setIsAddedToCart(true);
        setToastMessage('Item added to cart!');
        setToastType('success');
        // Clear toast after 3 seconds
        setTimeout(() => setToastMessage(''), 3000);
      } else {
        setError(data.error || 'Failed to add to cart');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEstimateAndSlice = async () => {
    if (!modelFile) {
      setError('Please upload a model first');
      return;
    }

    setLoading(true);
    setError('');
    try{
      // 1. upload to backend
      const upForm = new FormData();
      upForm.append('model', modelFile, modelFile.name);

      const upRes = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: upForm,
      });
      const upJson = await upRes.json();
      if (!upRes.ok) throw new Error(upJson?.message || 'Please login!');

      const uploadedFilenameValue = upJson.filename;
      if (!uploadedFilenameValue) throw new Error('Upload did not return a filename');
      setUploadedFilename(uploadedFilenameValue);

      // 2. request price estimation and slicing (body: { filename })
      const sliceRes = await fetch('/api/slice', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ filename: uploadedFilenameValue}),
      });
      const sliceJson = await sliceRes.json();
      if (!sliceRes.ok) throw new Error(sliceJson?.message || 'Slicing failed');

      const jobId = String(sliceJson.jobId);
      if (!jobId) throw new Error('Slicing did not return a job ID');

      // 3. poll for job completion
      const pollInterval = 2000;
      const maxAttempts = 60;
      let attempts = 0;
      while (attempts++ < maxAttempts) {
        const statusRes = await fetch(`/api/slice/job/${jobId}`);
        const statusJson = await statusRes.json();
        if (!statusRes.ok) throw new Error(statusJson?.message || 'Failed to get job status');

        const state = statusJson.state;
        const result = statusJson.result ?? null;
        const priceFromResp = result?.price ?? null;

        if (priceFromResp != null) {
          // 提取 gcode 路径的最后一个 / 后面的部分
          const gcodePath = result?.gcodePath ?? '';
          if (gcodePath) {
            const gcodeFilename = gcodePath.substring(gcodePath.lastIndexOf('/') + 1);
            setGcodePath(gcodeFilename);
          }
          setPrice(Number(priceFromResp));
          setLoading(false);
          return;
        }

        if (state === 'failed') {
          setError('Slicing failed');
          setLoading(false);
          return;
        }

        if (state === 'completed' && result) {
          // 任务已完成但未直接包含 price（保险起见再次检查）
          const finalPrice = result.price ?? null;
          if (finalPrice != null) {
            const gcodePath = result?.gcodePath ?? '';
            if (gcodePath) {
              const gcodeFilename = gcodePath.substring(gcodePath.lastIndexOf('/') + 1);
              setGcodePath(gcodeFilename);
            }
            setPrice(Number(finalPrice));
            setLoading(false);
            return; 
        }
      }
        await new Promise(res => setTimeout(res, pollInterval));
    }
      setError('Slicing timed out. Please try again later.');
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!modelFile || price === null) {
      setError('Please upload a model and estimate price first');
      return;
    }

    // 如果已经加入购物车，直接跳转（避免重复添加）
    if (isAddedToCart) {
      navigate('/checkout');
      return;
    }

    setLoading(true);
    try {
      // 1. 截图模型canvas
      const canvas = rendererRef.current?.domElement;
      if (!canvas) {
        setError('Failed to capture model screenshot');
        setLoading(false);
        return;
      }

      // 强制渲染一帧
      if (sceneRef.current && cameraRef.current && rendererRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      const thumbnailDataUrl = canvas.toDataURL('image/png');

      // 2. 将Data URL转换为Blob（二进制）
      const blob = await fetch(thumbnailDataUrl).then(r => r.blob());

      // 3. 创建FormData并添加所有数据
      const formData = new FormData();
      formData.append('thumbnail', blob); // 二进制截图
      formData.append('material', material);
      formData.append('color', color);
      formData.append('quantity', quantity.toString());
      formData.append('price', (price * quantity).toString());
      
      // 添加文件名和 gcode 路径（指向后端已有的文件）
      if (modelFile.name) {
        formData.append('name', modelFile.name);
      }
      
      if (gcodePath) {
        formData.append('gcodeLocalName', gcodePath);
      }

      const response = await fetch('/api/cart/add', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // 后端返回的商品数据，添加到本地购物车
        if (data.item) {
          const fileName = modelFile.name || uploadedFilename || data.item.name || '3D Print';
          const limitedName = extractTitleFromFilename(fileName);
          
          addItem({
            id: data.item.id || Date.now().toString(),
            title: limitedName,
            price: price,
            thumbnail: data.item.thumbnail || thumbnailDataUrl,
            material: material,
            color: color,
            name: uploadedFilename,
            gcodeLocalName: gcodePath || data.item.gcodeLocalName,
          }, quantity);
        } else {
          addItem({
            id: Date.now().toString(),
            title: extractTitleFromFilename(modelFile.name),
            price: price,
            thumbnail: thumbnailDataUrl,
            material: material,
            color: color,
            name: uploadedFilename,
            gcodeLocalName: gcodePath,
          }, quantity);
        }
        
        setIsAddedToCart(true);
        // 商品添加成功后跳转到 checkout 页面
        navigate('/checkout');
      } else {
        setError(data.error || 'Failed to add item to cart');
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.message || 'Failed to process checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-black text-white flex flex-col overflow-hidden font-space-grotesk">
      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          duration={3000}
          onClose={() => setToastMessage('')}
        />
      )}

      <header className="bg-gray-900 py-4 px-6 border-b border-gray-800 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button
            onClick={() => navigate('/')}
            className="text-2xl font-bold text-[#22D3EE] font-zen-dots hover:text-[#22D3EE]/80 transition-colors"
          >
            CR3O
          </button>
          <div className="flex gap-4">
            <button onClick={() => navigate('/cart')} className="text-gray-400 hover:text-white transition-colors">Cart</button>
            <button onClick={() => navigate('/orders')} className="text-gray-400 hover:text-white transition-colors">My Orders</button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <div className="h-full max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold mb-4">3D Print Your Model</h1>

          <div className="grid md:grid-cols-3 gap-6 h-[calc(100%-4rem)]">
            <div className="md:col-span-2 gradient-card flex flex-col h-full">
              <h2 className="text-xl font-semibold mb-4">Model Preview</h2>

              {!modelLoaded ? (
                <div className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center cursor-pointer hover:border-[#22D3EE] transition-colors h-full flex flex-col items-center justify-center">
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                    <input type="file" accept=".stl" onChange={handleFileUpload} hidden />
                    <p className="text-gray-400 text-lg mb-2">{loading ? 'Loading model...' : 'Click to upload STL file'}</p>
                    <p className="text-gray-500 text-sm">Only .stl files are supported</p>
                  </label>
                </div>
              ) : (
                <>
                  <div ref={canvasRef} className="w-full flex-1 bg-black rounded-lg mb-4 relative overflow-hidden" />
                  <label className="block">
                    <input type="file" accept=".stl" onChange={handleFileUpload} hidden />
                    <div className="text-center py-2 px-4 bg-[#22D3EE] text-black rounded-lg cursor-pointer hover:bg-[#22D3EE]/80 transition-colors font-semibold">
                      Upload New Model
                    </div>
                  </label>
                </>
              )}
            </div>

            <div className="md:col-span-1 gradient-card flex flex-col h-full overflow-hidden">
              <h2 className="text-xl font-semibold mb-4">Order Details</h2>

              {error && <div className="mb-4 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">{error}</div>}

              <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                <label className="block text-base font-semibold mb-2 text-white">Material Options</label>

                {/* material options omitted for brevity (kept as original) */}
                <div className="space-y-3 w-full">
                  <div onClick={() => { setMaterial('PLA'); setPrice(null); }} className={`p-3 w-full rounded-lg border-2 cursor-pointer transition-all ${material === 'PLA' ? 'border-[#22D3EE] bg-[#22D3EE]/10' : 'border-gray-700 bg-gray-800 hover:border-gray-600'}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold text-white">PLA</h3>
                        <p className="text-sm text-gray-300 mt-1">Standard</p>
                      </div>
                      <div className="text-sm text-[#22D3EE] font-medium">S$1 – S$2 / hour</div>
                    </div>
                  </div>

                  <div onClick={() => { setMaterial('ABS'); setPrice(null); }} className={`p-3 w-full rounded-lg border-2 cursor-pointer transition-all ${material === 'ABS' ? 'border-[#22D3EE] bg-[#22D3EE]/10' : 'border-gray-700 bg-gray-800 hover:border-gray-600'}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold text-white">ABS</h3>
                        <p className="text-sm text-gray-300 mt-1">Durable</p>
                      </div>
                      <div className="text-sm text-[#22D3EE] font-medium">S$2 – S$3 / hour</div>
                    </div>
                  </div>

                  <div onClick={() => { setMaterial('PETG'); setPrice(null); }} className={`p-3 w-full rounded-lg border-2 cursor-pointer transition-all ${material === 'PETG' ? 'border-[#22D3EE] bg-[#22D3EE]/10' : 'border-gray-700 bg-gray-800 hover:border-gray-600'}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold text-white">PETG</h3>
                        <p className="text-sm text-gray-300 mt-1">Strong</p>
                      </div>
                      <div className="text-sm text-[#22D3EE] font-medium">S$3 – S$4 / hour</div>
                    </div>
                  </div>

                  <div onClick={() => { setMaterial('Resin'); setPrice(null); }} className={`p-3 w-full rounded-lg border-2 cursor-pointer transition-all ${material === 'Resin' ? 'border-[#22D3EE] bg-[#22D3EE]/10' : 'border-gray-700 bg-gray-800 hover:border-gray-600'}`}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold text-white">Resin</h3>
                        <p className="text-sm text-gray-300 mt-1">High Detail</p>
                      </div>
                      <div className="text-sm text-[#22D3EE] font-medium">S$5 – S$8 / hour</div>
                    </div>
                  </div>
                </div>

<div className="flex justify-between items-start w-full gap-4">
  {/* Color - 左边 */}
  <div className="relative w-[120px]">
    <label className="block text-sm font-semibold mb-1 text-black">Color</label>
    <button
      type="button"
      onClick={() => setPickerOpen(v => !v)}
      aria-expanded={pickerOpen}
      aria-label="Choose color"
      className="flex items-center gap-2 px-2 py-2 bg-white border border-gray-300 rounded-lg w-full h-10 hover:bg-gray-50 transition-colors"
    >
      <span className="inline-block w-5 h-5 rounded" style={{ backgroundColor: color }} />
      <span className="text-sm text-gray-700 truncate">{color}</span>
    </button>
    {pickerOpen && (
      <div className="absolute left-0 top-full mt-1 z-50">
        <div className="bg-gray-900 p-2 rounded-lg shadow-lg" style={{ width: 120 }}>
          <HexColorPicker color={color} onChange={setColor} />
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-sm text-white"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => { setColor('#ffffff'); setPickerOpen(false); }}
              className="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-sm text-white"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    )}
  </div>

  {/* Quantity - 右边 */}
  <div className="w-[120px]">
    <label className="block text-sm font-semibold mb-1 text-black">Quantity</label>
    <input
      type="number"
      min={1}
      max={100}
      value={quantity}
      onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
      className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-black focus:outline-none focus:border-[#22D3EE] h-10"
    />
  </div>
</div>
                <button
                  onClick={handleEstimateAndSlice}
                  disabled={!modelLoaded || loading}
                  style={{ color: 'black' }}
                  className="w-full bg-[#22D3EE] font-semibold py-3 rounded-lg hover:bg-[#22D3EE]/80 transition-colors disabled:opacity-50 text-center whitespace-nowrap"
                >
                  {loading
                    ? 'Calculating'
                    : price === null
                    ? 'Estimate Price'
                    : `$${(price * quantity).toFixed(2)}`}
                </button>

                {price !== null && (
                  <div className="flex w-full gap-4">
                    <button onClick={handleAddToCart} disabled={!modelLoaded || price === null || loading} className="flex-1 flex justify-center items-center bg-transparent border-2 border-[#0891b2] text-white font-semibold py-3 rounded-lg hover:bg-[#0891b2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      Add to Cart
                    </button>

                    <button onClick={handleCheckout} disabled={!modelLoaded || price === null || loading} className="flex-1 flex justify-center items-center bg-transparent border-2 border-[#0891b2] text-white font-semibold py-3 rounded-lg hover:bg-[#0891b2] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      {loading ? 'Processing...' : 'Checkout'}
                    </button>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelOrderPage;