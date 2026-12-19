
#include <iostream>
#include <vector>
#include "algorithms.h"

using namespace std;

int main() {
    int choice;

    cout << "\n================================\n";
    cout << "       STUDYFLOW BACKEND\n";
    cout << "================================\n";

    cout << "\n1. Merge Sort";
    cout << "\n2. Greedy Algorithm";
    cout << "\n3. Dynamic Programming";
    cout << "\n4. Backtracking";
    cout << "\n5. Exit";

    while (true) {
        cout << "\n\nEnter your choice: ";
        cin >> choice;

        if (choice == 1) {
            int n;
            cout << "Enter number of tasks: ";
            cin >> n;

            vector<int> arr(n);
            cout << "Enter task priorities:\n";

            for (int i = 0; i < n; i++)
                cin >> arr[i];

            mergeSort(arr, 0, n - 1);

            cout << "Sorted priorities: ";
            for (int x : arr)
                cout << x << " ";
        }

        else if (choice == 2) {
            int n, limit;
            cout << "Enter number of tasks: ";
            cin >> n;

            vector<int> duration(n);
            cout << "Enter task durations:\n";

            for (int i = 0; i < n; i++)
                cin >> duration[i];

            cout << "Enter available time: ";
            cin >> limit;

            vector<int> result = greedySelect(duration, limit);

            cout << "Selected task durations: ";
            for (int x : result)
                cout << x << " ";

            cout << "\nTasks selected: " << result.size();
        }

        else if (choice == 3) {
            int n, capacity;
            cout << "Enter number of tasks: ";
            cin >> n;

            vector<int> time(n), value(n);

            cout << "Enter task durations:\n";
            for (int i = 0; i < n; i++)
                cin >> time[i];

            cout << "Enter task values:\n";
            for (int i = 0; i < n; i++)
                cin >> value[i];

            cout << "Enter available time: ";
            cin >> capacity;

            cout << "Maximum study value: "
                 << knapsack(time, value, capacity);
        }

        else if (choice == 4) {
            int n, limit;
            cout << "Enter number of tasks: ";
            cin >> n;

            vector<int> duration(n);

            cout << "Enter task durations:\n";
            for (int i = 0; i < n; i++)
                cin >> duration[i];

            cout << "Enter available time: ";
            cin >> limit;

            cout << "\nPossible schedules:\n";
            generateSchedules(duration, limit);
        }

        else if (choice == 5) {
            cout << "Exiting StudyFlow...\n";
            break;
        }

        else {
            cout << "Invalid choice!";
        }
    }

    return 0;
}
