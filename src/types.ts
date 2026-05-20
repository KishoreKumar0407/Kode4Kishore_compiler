/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'javascript' | 'python' | 'cpp' | 'java';

export interface CodeSnippet {
  language: Language;
  label: string;
  code: string;
}

export const SUPPORTED_LANGUAGES: CodeSnippet[] = [
  {
    language: 'javascript',
    label: 'JavaScript',
    code: `// Bubble Sort in JavaScript
function bubbleSort(arr) {
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
      }
    }
  }
  return arr;
}

const data = [64, 34, 25, 12, 22, 11, 90];
console.log("Original:", data);
console.log("Sorted:", bubbleSort(data));`
  },
  {
    language: 'python',
    label: 'Python',
    code: `# Fibonacci Sequence in Python
def fibonacci(n):
    fib_sequence = [0, 1]
    while len(fib_sequence) < n:
        fib_sequence.append(fib_sequence[-1] + fib_sequence[-2])
    return fib_sequence

n_terms = 10
print(f"First {n_terms} Fibonacci numbers:")
print(fibonacci(n_terms))`
  },
  {
    language: 'cpp',
    label: 'C++',
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> numbers = {1, 2, 3, 4, 5};
    int sum = 0;
    
    for(int n : numbers) {
        sum += n;
    }
    
    std::cout << "Sum of numbers: " << sum << std::endl;
    return 0;
}`
  },
  {
    language: 'java',
    label: 'Java',
    code: `public class HelloWorld {
    public static void main(String[] args) {
        String greeting = "Hello, Kode4Kishore!";
        int count = 5;
        
        for (int i = 0; i < count; i++) {
            System.out.println(greeting + " (" + (i + 1) + ")");
        }
    }
}`
  }
];

export interface LineExplanation {
  lineNumber: number;
  content: string;
  explanation: string;
}
