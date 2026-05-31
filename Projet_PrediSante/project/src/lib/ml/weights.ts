// Pre-trained model weights (simplified version for demonstration)
export const modelWeights = {
  cardiovascular: {
    dense_1: {
      kernel: [
        [0.15, 0.25, 0.1, 0.2, 0.3, 0.15, 0.2],
        [0.2, 0.3, 0.15, 0.25, 0.1, 0.2, 0.15]
      ],
      bias: [0.1, 0.15]
    },
    dense_2: {
      kernel: [[0.25], [0.3]],
      bias: [0.1]
    }
  },
  diabetes: {
    dense_1: {
      kernel: [
        [0.2, 0.15, 0.25, 0.1, 0.3, 0.2, 0.15],
        [0.15, 0.2, 0.1, 0.25, 0.15, 0.3, 0.2]
      ],
      bias: [0.15, 0.1]
    },
    dense_2: {
      kernel: [[0.3], [0.25]],
      bias: [0.15]
    }
  },
  parkinsons: {
    dense_1: {
      kernel: [
        [0.25, 0.2, 0.15, 0.3, 0.1, 0.25, 0.2],
        [0.2, 0.25, 0.3, 0.15, 0.2, 0.1, 0.25]
      ],
      bias: [0.2, 0.15]
    },
    dense_2: {
      kernel: [[0.25], [0.3]],
      bias: [0.2]
    }
  }
};