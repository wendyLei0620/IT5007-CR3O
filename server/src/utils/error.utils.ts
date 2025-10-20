export const formatValidationError = (err: any) => {
  if(err.name === 'ValidationError') {
    const errors: { [key: string]: string } = {};
    for (const field in err.errors) {
      errors[field] = err.errors[field].message;
    }
    return { message:'Validation Error', errors };
  }
  return { message: err.message || 'An unknown error occurred' };
}