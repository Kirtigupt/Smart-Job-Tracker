function createProblem(id, title, difficulty, sheets = [], companies = []) {
  return { id, title, difficulty, sheets, companies };
}

const dsaHierarchy = [
  {
    group: 'Foundation',
    topics: [
      {
        id: 'dsa-time-complexity', title: 'Time Complexity', explanation: 'Understanding how the runtime of an algorithm scales with input size.', difficulty: 'Beginner', estimatedTime: '1 Day',
        youtubeEmbed: 'https://www.youtube.com/embed/D6xkbGLQesk',
        resources: [
          { title: "GeeksforGeeks: Time Complexity", url: "https://www.geeksforgeeks.org/understanding-time-complexity-simple-examples/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-1', 'Analyze Time Complexity', 'Easy', ['NeetCode 150'], ['Google', 'Amazon'])], medium: [], hard: [] }, companyQuestions: ['Google', 'Amazon']
      },
      {
        id: 'dsa-space-complexity', title: 'Space Complexity', explanation: 'Understanding how the memory usage of an algorithm scales.', difficulty: 'Beginner', estimatedTime: '1 Day',
        youtubeEmbed: 'https://www.youtube.com/embed/VbMtwBXK9O0',
        resources: [
          { title: "GeeksforGeeks: Space Complexity", url: "https://www.geeksforgeeks.org/g-fact-86/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-2', 'Analyze Space Complexity', 'Easy', ['Blind 75'], ['Microsoft'])], medium: [], hard: [] }, companyQuestions: ['Microsoft', 'Apple']
      },
      {
        id: 'dsa-big-o', title: 'Big O Notation', explanation: 'Mathematical notation that describes the limiting behavior of a function.', difficulty: 'Beginner', estimatedTime: '1 Day',
        youtubeEmbed: 'https://www.youtube.com/embed/__vX2sjlpXU',
        resources: [
          { title: "Big-O Cheat Sheet", url: "https://www.bigocheatsheet.com/", type: "docs" },
          { title: "FreeCodeCamp: Big O", url: "https://www.freecodecamp.org/news/big-o-notation-why-it-matters-and-why-it-doesnt-1674cfa8a23c/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-3', 'Big O Practice', 'Easy', ['Love Babbar'], ['Meta'])], medium: [], hard: [] }, companyQuestions: ['Meta', 'Uber']
      },
      {
        id: 'dsa-recursion', title: 'Recursion', explanation: 'Functions that call themselves to solve smaller instances of the same problem.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/IJDJ0kBx2LM',
        resources: [
          { title: "Striver: Recursion Playlist", url: "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/", type: "platform" },
          { title: "Recursion Visually Explained", url: "https://visualgo.net/en/recursion", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-4', 'Fibonacci Number', 'Easy', ['Blind 75'], ['Amazon', 'Wipro'])], medium: [createProblem('p-5', 'Pow(x, n)', 'Medium', ['Striver A2Z'], ['Google'])], hard: [] }, companyQuestions: ['Amazon', 'Google']
      },
      {
        id: 'dsa-bit-manipulation', title: 'Bit Manipulation', explanation: 'Techniques for operating on bits to optimize space and time.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/5Okw1R9MAEQ',
        resources: [
          { title: "Bit Manipulation Tricks", url: "https://graphics.stanford.edu/~seander/bithacks.html", type: "docs" },
          { title: "NeetCode: Bit Manipulation", url: "https://neetcode.io/practice", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-6', 'Single Number', 'Easy', ['Blind 75'], ['Amazon'])], medium: [createProblem('p-7', 'Sum of Two Integers', 'Medium', ['NeetCode 150'], ['Meta'])], hard: [] }, companyQuestions: ['Meta', 'Amazon']
      }
    ]
  },
  {
    group: 'Arrays & Strings',
    topics: [
      {
        id: 'dsa-arrays', title: 'Arrays', explanation: 'Contiguous memory allocation fundamentals and basic operations.', difficulty: 'Beginner', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/bC7o8P_Ste4',
        resources: [
          { title: "GeeksForGeeks: Arrays", url: "https://www.geeksforgeeks.org/array-data-structure/", type: "docs" },
          { title: "LeetCode: Fun with Arrays", url: "https://leetcode.com/explore/learn/card/fun-with-arrays/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-8', 'Two Sum', 'Easy', ['Blind 75'], ['Amazon', 'Google']), createProblem('p-9', 'Contains Duplicate', 'Easy', ['Blind 75'], ['Microsoft'])], medium: [createProblem('p-10', 'Product of Array Except Self', 'Medium', ['Blind 75'], ['Amazon'])], hard: [] }, companyQuestions: ['Google', 'Meta', 'Amazon']
      },
      {
        id: 'dsa-strings', title: 'Strings', explanation: 'Sequence of characters and manipulation techniques.', difficulty: 'Beginner', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/WqfwWk7uKzc',
        resources: [
          { title: "String Algorithms", url: "https://cp-algorithms.com/string/string-hashing.html", type: "docs" },
          { title: "LeetCode: String Explore Card", url: "https://leetcode.com/explore/learn/card/array-and-string/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-11', 'Valid Anagram', 'Easy', ['Blind 75'], ['Amazon', 'Microsoft'])], medium: [createProblem('p-12', 'Group Anagrams', 'Medium', ['Blind 75'], ['Amazon', 'Uber'])], hard: [] }, companyQuestions: ['Amazon', 'Microsoft']
      },
      {
        id: 'dsa-sliding-window', title: 'Sliding Window', explanation: 'Optimization technique for subarray or substring problems.', difficulty: 'Intermediate', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/GcW4T0oNNX0',
        resources: [
          { title: "Aditya Verma: Sliding Window", url: "https://www.youtube.com/playlist?list=PL_z_8CaSLPWeM8BDJmIYDaoQ5zuwyxvwj", type: "youtube" },
          { title: "Sliding Window Pattern", url: "https://emre.me/coding-patterns/sliding-window/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-13', 'Best Time to Buy and Sell Stock', 'Easy', ['Blind 75'], ['Amazon'])], medium: [createProblem('p-14', 'Longest Substring Without Repeating Characters', 'Medium', ['Blind 75'], ['Meta'])], hard: [createProblem('p-15', 'Sliding Window Maximum', 'Hard', ['NeetCode 150'], ['Google'])] }, companyQuestions: ['Meta', 'Amazon', 'Google']
      },
      {
        id: 'dsa-prefix-sum', title: 'Prefix Sum', explanation: 'Preprocessing technique to find sum of subarrays in O(1) time.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/pVS3yhlzrl0',
        resources: [
          { title: "Prefix Sum Tutorial", url: "https://usaco.guide/silver/prefix-sums?lang=cpp", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-16', 'Range Sum Query - Immutable', 'Easy', ['Striver A2Z'], ['Meta'])], medium: [createProblem('p-17', 'Subarray Sum Equals K', 'Medium', ['NeetCode 150'], ['Meta', 'Google'])], hard: [] }, companyQuestions: ['Meta', 'Google']
      },
      {
        id: 'dsa-two-pointers', title: 'Two Pointers', explanation: 'Technique using two indices to process elements in a sequence.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/On03HWe2tZM',
        resources: [
          { title: "Two Pointers Pattern", url: "https://emre.me/coding-patterns/two-pointers/", type: "docs" },
          { title: "NeetCode Practice", url: "https://neetcode.io/practice", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-18', 'Valid Palindrome', 'Easy', ['Blind 75'], ['Amazon'])], medium: [createProblem('p-19', 'Container With Most Water', 'Medium', ['Blind 75'], ['Google', 'Meta'])], hard: [createProblem('p-20', 'Trapping Rain Water', 'Hard', ['Blind 75'], ['Amazon', 'Google'])] }, companyQuestions: ['Amazon', 'Google', 'Meta']
      }
    ]
  },
  {
    group: 'Linear DS',
    topics: [
      {
        id: 'dsa-linked-list', title: 'Linked List', explanation: 'Node-based sequential collection where elements are linked using pointers.', difficulty: 'Intermediate', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/G0_I-ZF0S38',
        resources: [
          { title: "LeetCode: Linked List Card", url: "https://leetcode.com/explore/learn/card/linked-list/", type: "platform" },
          { title: "Linked List Visualizer", url: "https://visualgo.net/en/list", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-21', 'Reverse Linked List', 'Easy', ['Blind 75'], ['Amazon', 'Microsoft'])], medium: [createProblem('p-22', 'Reorder List', 'Medium', ['Blind 75'], ['Meta'])], hard: [createProblem('p-23', 'Merge k Sorted Lists', 'Hard', ['Blind 75'], ['Amazon', 'Google'])] }, companyQuestions: ['Microsoft', 'Amazon']
      },
      {
        id: 'dsa-stack', title: 'Stack', explanation: 'LIFO (Last-In-First-Out) data structure.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/bxRVz8zklWE',
        resources: [
          { title: "Aditya Verma: Stack Playlist", url: "https://www.youtube.com/playlist?list=PL_z_8CaSLPWdeOezg68SKkeLN4-T_jNHd", type: "youtube" },
          { title: "Stack Tutorial", url: "https://www.geeksforgeeks.org/stack-data-structure/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-24', 'Valid Parentheses', 'Easy', ['Blind 75'], ['Amazon', 'Google'])], medium: [createProblem('p-25', 'Evaluate Reverse Polish Notation', 'Medium', ['NeetCode 150'], ['LinkedIn'])], hard: [createProblem('p-26', 'Largest Rectangle in Histogram', 'Hard', ['NeetCode 150'], ['Google'])] }, companyQuestions: ['Meta', 'Google']
      },
      {
        id: 'dsa-queue', title: 'Queue', explanation: 'FIFO (First-In-First-Out) data structure.', difficulty: 'Beginner', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/yzBksEQX2uo',
        resources: [
          { title: "Queue Data Structure", url: "https://www.geeksforgeeks.org/queue-data-structure/", type: "docs" },
          { title: "LeetCode: Queue Card", url: "https://leetcode.com/explore/learn/card/queue-stack/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-27', 'Implement Queue using Stacks', 'Easy', ['Blind 75'], ['Microsoft'])], medium: [], hard: [] }, companyQuestions: ['Microsoft']
      },
      {
        id: 'dsa-deque', title: 'Deque', explanation: 'Double-ended queue.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/pqg0NA2Pz4c',
        resources: [
          { title: "Deque Explained", url: "https://www.geeksforgeeks.org/deque-set-1-introduction-applications/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-28', 'Design Circular Deque', 'Medium', ['Striver A2Z'], ['Apple'])], hard: [] }, companyQuestions: ['Apple']
      }
    ]
  },
  {
    group: 'Hashing',
    topics: [
      {
        id: 'dsa-hashmap', title: 'HashMap', explanation: 'Key-value mapping data structure.', difficulty: 'Beginner', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/KN3A5vF3YpE',
        resources: [
          { title: "LeetCode: Hash Table Card", url: "https://leetcode.com/explore/learn/card/hash-table/", type: "platform" },
          { title: "Hash Table Implementation", url: "https://www.geeksforgeeks.org/hashing-data-structure/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-29', 'Two Sum', 'Easy', ['Blind 75'], ['Amazon'])], medium: [createProblem('p-30', 'LRU Cache', 'Medium', ['Blind 75'], ['Google', 'Amazon'])], hard: [] }, companyQuestions: ['Google', 'Amazon']
      },
      {
        id: 'dsa-hashset', title: 'HashSet', explanation: 'Collection of unique elements.', difficulty: 'Beginner', estimatedTime: '1 Day',
        youtubeEmbed: 'https://www.youtube.com/embed/g2llD8yG1v0',
        resources: [
          { title: "HashSet Overview", url: "https://www.geeksforgeeks.org/hashset-in-java/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-31', 'Contains Duplicate', 'Easy', ['Blind 75'], ['Microsoft'])], medium: [createProblem('p-32', 'Longest Consecutive Sequence', 'Medium', ['Blind 75'], ['Google'])], hard: [] }, companyQuestions: ['Microsoft', 'Google']
      }
    ]
  },
  {
    group: 'Searching & Sorting',
    topics: [
      {
        id: 'dsa-binary-search', title: 'Binary Search', explanation: 'Efficient searching algorithm for sorted arrays.', difficulty: 'Intermediate', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/s4DPM8ct1pI',
        resources: [
          { title: "Aditya Verma: Binary Search", url: "https://www.youtube.com/playlist?list=PL_z_8CaSLPWeYfhtuKHj-9MpYb6XQJ_f2", type: "youtube" },
          { title: "LeetCode: Binary Search Card", url: "https://leetcode.com/explore/learn/card/binary-search/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-33', 'Binary Search', 'Easy', ['Blind 75'], ['Google'])], medium: [createProblem('p-34', 'Search in Rotated Sorted Array', 'Medium', ['Blind 75'], ['Amazon', 'Meta'])], hard: [createProblem('p-35', 'Median of Two Sorted Arrays', 'Hard', ['Blind 75'], ['Google', 'Amazon'])] }, companyQuestions: ['Google', 'Meta', 'Amazon']
      },
      {
        id: 'dsa-merge-sort', title: 'Merge Sort', explanation: 'Divide and conquer sorting algorithm.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/mB5HXBb_HY8',
        resources: [
          { title: "Merge Sort Visualization", url: "https://visualgo.net/en/sorting", type: "docs" },
          { title: "CP Algorithms: Merge Sort", url: "https://cp-algorithms.com/data_structures/merge-sort-tree.html", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-36', 'Sort an Array', 'Medium', ['Striver A2Z'], ['Microsoft'])], hard: [] }, companyQuestions: ['Microsoft']
      },
      {
        id: 'dsa-quick-sort', title: 'Quick Sort', explanation: 'Efficient in-place sorting algorithm.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/Hoixgm4-P4M',
        resources: [
          { title: "Quick Sort Visualization", url: "https://visualgo.net/en/sorting", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-37', 'Kth Largest Element in an Array', 'Medium', ['Blind 75'], ['Meta', 'Amazon'])], hard: [] }, companyQuestions: ['Meta', 'Amazon']
      }
    ]
  },
  {
    group: 'Trees',
    topics: [
      {
        id: 'dsa-binary-tree', title: 'Binary Trees', explanation: 'Tree data structure in which each node has at most two children.', difficulty: 'Intermediate', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/_PNwaNOg8ZE',
        resources: [
          { title: "Striver: Binary Trees", url: "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/", type: "platform" },
          { title: "LeetCode: Binary Tree Card", url: "https://leetcode.com/explore/learn/card/data-structure-tree/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-38', 'Invert Binary Tree', 'Easy', ['Blind 75'], ['Google'])], medium: [createProblem('p-39', 'Binary Tree Level Order Traversal', 'Medium', ['Blind 75'], ['Amazon'])], hard: [createProblem('p-40', 'Binary Tree Maximum Path Sum', 'Hard', ['Blind 75'], ['Meta'])] }, companyQuestions: ['Amazon', 'Google']
      },
      {
        id: 'dsa-bst', title: 'BST', explanation: 'Binary Search Tree properties.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/p7-9IGDQWtw',
        resources: [
          { title: "LeetCode: BST Card", url: "https://leetcode.com/explore/learn/card/introduction-to-data-structure-binary-search-tree/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-41', 'Lowest Common Ancestor of a BST', 'Easy', ['Blind 75'], ['Amazon'])], medium: [createProblem('p-42', 'Validate Binary Search Tree', 'Medium', ['Blind 75'], ['Meta', 'Amazon'])], hard: [] }, companyQuestions: ['Meta', 'Amazon']
      },
      {
        id: 'dsa-traversals', title: 'Traversals', explanation: 'In-order, Pre-order, Post-order traversals.', difficulty: 'Beginner', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/jmy0LaGET1I',
        resources: [
          { title: "Tree Traversals Overview", url: "https://www.geeksforgeeks.org/tree-traversals-inorder-preorder-and-postorder/", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-43', 'Binary Tree Inorder Traversal', 'Easy', ['Blind 75'], ['Microsoft'])], medium: [], hard: [] }, companyQuestions: ['Microsoft']
      },
      {
        id: 'dsa-lca', title: 'LCA', explanation: 'Lowest Common Ancestor in trees.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/gs2LMfuNN9I',
        resources: [
          { title: "CP Algorithms: LCA", url: "https://cp-algorithms.com/graph/lca.html", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-44', 'Lowest Common Ancestor of a Binary Tree', 'Medium', ['Blind 75'], ['Meta', 'Amazon'])], hard: [] }, companyQuestions: ['Meta', 'Amazon']
      }
    ]
  },
  {
    group: 'Heaps',
    topics: [
      {
        id: 'dsa-priority-queue', title: 'Priority Queue', explanation: 'Abstract data type for managing ordered elements.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/wptevk0bshY',
        resources: [
          { title: "NeetCode: Heaps", url: "https://neetcode.io/practice", type: "platform" },
          { title: "Aditya Verma: Heaps", url: "https://www.youtube.com/playlist?list=PL_z_8CaSLPWtKezbgTWZAjiPdAHHKWZPI", type: "youtube" }
        ],
        leetcode: { easy: [createProblem('p-45', 'Kth Largest Element in a Stream', 'Easy', ['NeetCode 150'], ['Amazon'])], medium: [createProblem('p-46', 'Task Scheduler', 'Medium', ['Blind 75'], ['Meta'])], hard: [] }, companyQuestions: ['Meta', 'Amazon']
      },
      {
        id: 'dsa-min-heap', title: 'Min Heap', explanation: 'Binary tree where parent is less than or equal to children.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/t0Cq6tVNRBA',
        resources: [
          { title: "Heap Data Structure", url: "https://www.geeksforgeeks.org/binary-heap/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-47', 'Top K Frequent Elements', 'Medium', ['Blind 75'], ['Amazon'])], hard: [] }, companyQuestions: ['Amazon']
      },
      {
        id: 'dsa-max-heap', title: 'Max Heap', explanation: 'Binary tree where parent is greater than or equal to children.', difficulty: 'Intermediate', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/HqPJF2L5h9U',
        resources: [
          { title: "Visualgo: Heap", url: "https://visualgo.net/en/heap", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-48', 'Reorganize String', 'Medium', ['Striver A2Z'], ['Amazon'])], hard: [createProblem('p-49', 'Find Median from Data Stream', 'Hard', ['Blind 75'], ['Google', 'Meta'])] }, companyQuestions: ['Google', 'Meta']
      }
    ]
  },
  {
    group: 'Graphs',
    topics: [
      {
        id: 'dsa-bfs', title: 'BFS', explanation: 'Breadth-First Search traversal.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/-tgVpUgsQ5k',
        resources: [
          { title: "Striver: Graph Series", url: "https://takeuforward.org/graph/strivers-graph-series-top-graph-interview-questions/", type: "platform" },
          { title: "CP Algorithms: BFS", url: "https://cp-algorithms.com/graph/breadth-first-search.html", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-50', 'Flood Fill', 'Easy', ['Love Babbar'], ['Amazon'])], medium: [createProblem('p-51', 'Rotting Oranges', 'Medium', ['NeetCode 150'], ['Amazon'])], hard: [] }, companyQuestions: ['Amazon']
      },
      {
        id: 'dsa-dfs', title: 'DFS', explanation: 'Depth-First Search traversal.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/uDWjdQfQ-Wk',
        resources: [
          { title: "CP Algorithms: DFS", url: "https://cp-algorithms.com/graph/depth-first-search.html", type: "docs" }
        ],
        leetcode: { easy: [createProblem('p-52', 'Island Perimeter', 'Easy', ['Striver A2Z'], ['Google'])], medium: [createProblem('p-53', 'Number of Islands', 'Medium', ['Blind 75'], ['Amazon', 'Google'])], hard: [] }, companyQuestions: ['Amazon', 'Google']
      },
      {
        id: 'dsa-topological-sort', title: 'Topological Sort', explanation: 'Linear ordering of vertices in a DAG.', difficulty: 'Advanced', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/cIBFEhD77b4',
        resources: [
          { title: "Topological Sort Explained", url: "https://www.geeksforgeeks.org/topological-sorting/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-54', 'Course Schedule', 'Medium', ['Blind 75'], ['Meta', 'Amazon'])], hard: [createProblem('p-55', 'Alien Dictionary', 'Hard', ['Blind 75'], ['Meta'])] }, companyQuestions: ['Meta', 'Amazon']
      },
      {
        id: 'dsa-mst', title: 'MST', explanation: 'Minimum Spanning Tree algorithms (Kruskal, Prim).', difficulty: 'Advanced', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/4ZlIG0QFfqk',
        resources: [
          { title: "Abdul Bari: Kruskal's MST", url: "https://www.youtube.com/watch?v=4ZlIG0QFfqk", type: "youtube" },
          { title: "Abdul Bari: Prim's MST", url: "https://www.youtube.com/watch?v=4nIahebw8Z4", type: "youtube" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-56', 'Min Cost to Connect All Points', 'Medium', ['NeetCode 150'], ['Google'])], hard: [] }, companyQuestions: ['Google']
      },
      {
        id: 'dsa-shortest-path', title: 'Shortest Path', explanation: 'Algorithms like Dijkstra and Bellman-Ford.', difficulty: 'Advanced', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/V6H1qAeB-l4',
        resources: [
          { title: "Abdul Bari: Dijkstra", url: "https://www.youtube.com/watch?v=XB4MIexjvY0", type: "youtube" },
          { title: "CP Algorithms: Dijkstra", url: "https://cp-algorithms.com/graph/dijkstra.html", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-57', 'Network Delay Time', 'Medium', ['NeetCode 150'], ['Google', 'Amazon'])], hard: [createProblem('p-58', 'Cheapest Flights Within K Stops', 'Hard', ['NeetCode 150'], ['Uber'])] }, companyQuestions: ['Google', 'Amazon']
      }
    ]
  },
  {
    group: 'Advanced',
    topics: [
      {
        id: 'dsa-greedy', title: 'Greedy', explanation: 'Making the locally optimal choice at each stage.', difficulty: 'Intermediate', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/bC7o8P_Ste4',
        resources: [
          { title: "Striver: Greedy Playlist", url: "https://takeuforward.org/interviews/strivers-sde-sheet-top-coding-interview-problems/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-59', 'Assign Cookies', 'Easy', ['Striver A2Z'], ['Amazon'])], medium: [createProblem('p-60', 'Jump Game', 'Medium', ['Blind 75'], ['Amazon'])], hard: [] }, companyQuestions: ['Amazon']
      },
      {
        id: 'dsa-backtracking', title: 'Backtracking', explanation: 'Algorithmic-technique for solving problems recursively by trying to build a solution incrementally.', difficulty: 'Advanced', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/Zq4upTEaQyM',
        resources: [
          { title: "Backtracking Explained", url: "https://www.geeksforgeeks.org/backtracking-algorithms/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-61', 'Combination Sum', 'Medium', ['Blind 75'], ['Amazon', 'Meta']), createProblem('p-62', 'Word Search', 'Medium', ['Blind 75'], ['Amazon'])], hard: [createProblem('p-63', 'N-Queens', 'Hard', ['Blind 75'], ['Meta'])] }, companyQuestions: ['Amazon', 'Meta']
      },
      {
        id: 'dsa-tries', title: 'Tries', explanation: 'Prefix tree for efficient string retrieval.', difficulty: 'Advanced', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/oobqoCJlHA0',
        resources: [
          { title: "Trie Implementations", url: "https://cp-algorithms.com/string/trie.html", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-64', 'Implement Trie (Prefix Tree)', 'Medium', ['Blind 75'], ['Google', 'Amazon'])], hard: [createProblem('p-65', 'Word Search II', 'Hard', ['Blind 75'], ['Google', 'Meta'])] }, companyQuestions: ['Google', 'Meta']
      },
      {
        id: 'dsa-segment-trees', title: 'Segment Trees', explanation: 'Tree data structure for storing intervals or segments.', difficulty: 'Advanced', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/Oq2E2yGadnU',
        resources: [
          { title: "CP Algorithms: Segment Tree", url: "https://cp-algorithms.com/data_structures/segment_tree.html", type: "docs" }
        ],
        leetcode: { easy: [], medium: [], hard: [createProblem('p-66', 'Range Sum Query - Mutable', 'Hard', ['Striver A2Z'], ['Google'])] }, companyQuestions: ['Google']
      }
    ]
  },
  {
    group: 'Dynamic Programming',
    topics: [
      {
        id: 'dsa-1d-dp', title: '1D DP', explanation: 'Dynamic Programming where the state depends on a single variable.', difficulty: 'Advanced', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/FfXoiwwnxFw',
        resources: [
          { title: "Aditya Verma: DP Playlist", url: "https://www.youtube.com/playlist?list=PL_z_8CaSLPWekqhdCPmFomhvePonEwpIS", type: "youtube" },
          { title: "Striver: DP Series", url: "https://takeuforward.org/dynamic-programming/striver-dp-series-dynamic-programming-problems/", type: "platform" }
        ],
        leetcode: { easy: [createProblem('p-67', 'Climbing Stairs', 'Easy', ['Blind 75'], ['Amazon'])], medium: [createProblem('p-68', 'House Robber', 'Medium', ['Blind 75'], ['Google']), createProblem('p-69', 'Word Break', 'Medium', ['Blind 75'], ['Amazon', 'Meta'])], hard: [] }, companyQuestions: ['Amazon', 'Google', 'Meta']
      },
      {
        id: 'dsa-2d-dp', title: '2D DP', explanation: 'Dynamic Programming where the state depends on two variables.', difficulty: 'Advanced', estimatedTime: '4 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/yLQhMszG_ns',
        resources: [
          { title: "Dynamic Programming Patterns", url: "https://emre.me/coding-patterns/dynamic-programming/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-70', 'Unique Paths', 'Medium', ['Blind 75'], ['Amazon'])], hard: [createProblem('p-71', 'Regular Expression Matching', 'Hard', ['NeetCode 150'], ['Google', 'Meta'])] }, companyQuestions: ['Google', 'Meta']
      },
      {
        id: 'dsa-knapsack', title: 'Knapsack', explanation: 'Combinatorial optimization problem variants.', difficulty: 'Advanced', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/1RUKOMONPl0',
        resources: [
          { title: "Knapsack Variations", url: "https://www.geeksforgeeks.org/0-1-knapsack-problem-dp-10/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-72', 'Coin Change', 'Medium', ['Blind 75'], ['Amazon'])], hard: [] }, companyQuestions: ['Amazon']
      },
      {
        id: 'dsa-lis', title: 'LIS', explanation: 'Longest Increasing Subsequence.', difficulty: 'Advanced', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/ekcwDlZvsoIQ',
        resources: [
          { title: "LIS Explained", url: "https://cp-algorithms.com/sequences/longest_increasing_subsequence.html", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-73', 'Longest Increasing Subsequence', 'Medium', ['Blind 75'], ['Google'])], hard: [] }, companyQuestions: ['Google']
      },
      {
        id: 'dsa-lcs', title: 'LCS', explanation: 'Longest Common Subsequence.', difficulty: 'Advanced', estimatedTime: '2 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/NPZn9jBrX8U',
        resources: [
          { title: "LCS Tutorial", url: "https://www.geeksforgeeks.org/longest-common-subsequence-dp-4/", type: "docs" }
        ],
        leetcode: { easy: [], medium: [createProblem('p-74', 'Longest Common Subsequence', 'Medium', ['Blind 75'], ['Google'])], hard: [] }, companyQuestions: ['Google']
      },
      {
        id: 'dsa-dp-trees', title: 'DP on Trees', explanation: 'Dynamic programming applied on tree data structures.', difficulty: 'Advanced', estimatedTime: '3 Days',
        youtubeEmbed: 'https://www.youtube.com/embed/wXz4kX6209Q',
        resources: [
          { title: "Aditya Verma: DP on Trees", url: "https://www.youtube.com/playlist?list=PL_z_8CaSLPWekqhdCPmFomhvePonEwpIS", type: "youtube" }
        ],
        leetcode: { easy: [], medium: [], hard: [createProblem('p-75', 'Binary Tree Maximum Path Sum', 'Hard', ['Blind 75'], ['Meta'])] }, companyQuestions: ['Meta']
      }
    ]
  }
];

function getDSABlueprint() {
  return dsaHierarchy;
}

module.exports = { getDSABlueprint };
