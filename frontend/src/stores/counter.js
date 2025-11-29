// Example store using a simple counter
let counterValue = 0;

export function useCounter() {
  return {
    get value() {
      return counterValue;
    },
    increment() {
      counterValue++;
    },
    decrement() {
      counterValue--;
    }
  };
}