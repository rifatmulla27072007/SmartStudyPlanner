
#ifndef ALGORITHMS_H
#define ALGORITHMS_H

#include <vector>
using namespace std;

// Divide and Conquer
void mergeSort(vector<int>& arr, int left, int right);

// Greedy Algorithm
vector<int> greedySelect(vector<int> duration, int availableTime);

// Dynamic Programming
int knapsack(vector<int> time, vector<int> value, int capacity);

// Backtracking
void generateSchedules(vector<int>& duration, int limitTime);

// Heap / Priority Queue
vector<int> priorityQueueOrder(vector<int> priorities);

#endif
