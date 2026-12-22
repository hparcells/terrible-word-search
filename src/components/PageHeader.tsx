function PageHeader() {
  return (
    <header>
      <h1 className='font-cutive text-2xl tracking-tight sm:text-4xl'>
        <span className='rounded-full bg-yellow-300 px-3'>Terrible</span> Word Search
      </h1>
      <p className='mt-3 text-stone-600'>
        One hidden word, surrounded by nothing but its own letters.
      </p>
    </header>
  );
}

export default PageHeader;
