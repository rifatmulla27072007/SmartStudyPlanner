#include <functional>
#include "algorithms.h"
#include <algorithm>
#include <iostream>
#include <queue>
using namespace std;

// 1. Merge Sort - Divide and Conquer
void mergeSort(vector<int>& arr, int left, int right) {
    if (left >= right) return;

    int mid = (left + right) / 2;

    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);

    vector<int> temp;
    int i = left, j = mid + 1;

    while (i <= mid && j <= right) {
        if (arr[i] < arr[j])
            temp.push_back(arr[i++]);
        else
            temp.push_back(arr[j++]);
    }

    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= right) temp.push_back(arr[j++]);

    for (int k = 0; k < temp.size(); k++)
        arr[left + k] = temp[k];
}

// 2. Greedy Algorithm
vector<int> greedySelect(vector<int> duration, int availableTime) {
    sort(duration.begin(), duration.end());

    vector<int> selected;
    int total = 0;

    for (int d : duration) {
        if (total + d <= availableTime) {
            selected.push_back(d);
            total += d;
        }
    }

    return selected;
}

// 3. Dynamic Programming - 0/1 Knapsack
int knapsack(vector<int> time, vector<int> value, int capacity) {
    int n = time.size();

    vector<vector<int>> dp(n + 1, vector<int>(capacity + 1, 0));

    for (int i = 1; i <= n; i++) {
        for (int w = 0; w <= capacity; w++) {
            dp[i][w] = dp[i - 1][w];

            if (time[i - 1] <= w) {
                dp[i][w] = max(dp[i][w],
                    value[i - 1] + dp[i - 1][w - time[i - 1]]);
            }
        }
    }

    return dp[n][capacity];
}

// 4. Backtracking
void generateSchedules(vector<int>& duration, int limitTime) {
    vector<int> selected;

    function<void(int, int)> solve = [&](int index, int total) {
        if (total > limitTime) return;

        if (index == duration.size()) {
            cout << "Schedule: ";

            for (int x : selected)
                cout << x << " ";

            cout << "| Total: " << total << endl;
            return;
        }

        selected.push_back(duration[index]);
        solve(index + 1, total + duration[index]);

        selected.pop_back();
        solve(index + 1, total);
    };

    solve(0, 0);
}

// 5. Heap - Priority Queue
vector<int> priorityQueueOrder(vector<int> priorities) {
    priority_queue<int> pq;

    for (int p : priorities)
        pq.push(p);

    vector<int> result;

    while (!pq.empty()) {
        result.push_back(pq.top());
        pq.pop();
    }

    return result;
}
