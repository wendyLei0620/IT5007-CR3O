import InfiniteMenu from './InfiniteMenu';

const images = [
  {
    image: '/assets/gallery/1.jpg',
    link: '/assets/gallery/1.jpg',
    title: '3D Model 1',
    // description: '科技感模型1'
  },
  {
    image: '/assets/gallery/2.png',
    link: '/assets/gallery/2.png',
    title: '3D Model 2',
    // description: '3D Mushroom-like Structure'
  },
  {
    image: '/assets/gallery/3.jpg',
    link: '/assets/gallery/3.jpg',
    title: '3D Model 3',
    // description: '科技感模型3'
  },
  {
    image: '/assets/gallery/4.jpg',
    link: '/assets/gallery/4.jpg',
    title: '3D Model 4',
    // description: '科技感模型4'
  },
  {
    image: '/assets/gallery/5.jpg',
    link: '/assets/gallery/5.jpg',
    title: '3D Model 5',
    // description: '科技感模型5'
  },
  {
    image: '/assets/gallery/6.jpg',
    link: '/assets/gallery/6.jpg',
    title: '3D Model 6',
    // description: '科技感模型6'
  },
  {
    image: '/assets/gallery/7.jpg',
    link: '/assets/gallery/7.jpg',
    title: '3D Model 7',
    // description: '科技感模型7'
  },
  {
    image: '/assets/gallery/8.png',
    link: '/assets/gallery/8.png',
    title: '3D Model 8',
    // description: '科技感模型8'
  },
  {
    image: '/assets/gallery/9.jpg',
    link: '/assets/gallery/9.jpg',
    title: '3D Model 9',
    // description: '科技感模型9'
  }

];

const Gallery = () => {
  return (
    <section id="gallery" className="py-16 bg-black text-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4 font-space-grotesk">
            Our Gallery
          </h2>
          <p className="text-gray-400 text-lg font-light font-space-grotesk">
            Discover the precision and quality of our 3D printing services
          </p>
        </div>
      </div>
      <div style={{ width: '100vw', height: '600px', position: 'relative' }}>
        <InfiniteMenu items={images} />
      </div>
    </section>
  );
};

export default Gallery;