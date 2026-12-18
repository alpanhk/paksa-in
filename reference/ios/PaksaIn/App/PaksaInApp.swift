import SwiftUI

@main
struct PaksaInApp: App {
    @State private var model = DayViewModel()

    var body: some Scene {
        WindowGroup {
            HomeView(model: model)
        }
    }
}
