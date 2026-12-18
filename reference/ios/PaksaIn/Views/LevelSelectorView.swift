import SwiftUI
import UIKit

struct LevelSelectorView: View {
    let model: DayViewModel
    @State private var choice: Strictness
    @Environment(\.dismiss) private var dismiss

    init(model: DayViewModel) {
        self.model = model
        _choice = State(initialValue: model.level)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 15) {
                Button("Batal") { dismiss() }.tint(.blue)
                Text("Pilih Level Kegalakan").font(.largeTitle.bold()).minimumScaleFactor(0.8).lineLimit(1)
                Text("Pilih kepribadian Paksa-In yang paling cocok buat ngatur hidupmu.")
                    .foregroundStyle(.secondary)
                ForEach(Strictness.allCases) { item in card(item) }
                VStack(alignment: .leading, spacing: 13) {
                    Label("Yang bakal berubah", systemImage: "megaphone.fill").bold()
                    HStack {
                        hint("Warna UI", "paintpalette")
                        Divider()
                        hint("Nada Bicara", "ellipsis.message")
                        Divider()
                        hint("Hukuman", "checkmark.shield")
                    }
                }.padding().background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20))
            }.padding(20)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .safeAreaInset(edge: .bottom) {
            Button {
                model.day.level = choice
                dismiss()
            } label: {
                Text("Gunakan Level Ini").font(.headline).frame(maxWidth: .infinity).padding(.vertical, 8)
            }.buttonStyle(.borderedProminent).controlSize(.large).tint(choice.accent).padding(.horizontal, 20)
        }
    }

    private func hint(_ title: String, _ symbol: String) -> some View {
        VStack {
            Image(systemName: symbol).font(.title2)
            Text(title).font(.caption)
        }.frame(maxWidth: .infinity)
    }
    private func card(_ item: Strictness) -> some View {
        let selected = item == choice
        return Button {
            withAnimation(.snappy) { choice = item }
            // Getaran ringan/sedang, atau dua ketukan berat untuk Psycho.
            let style: UIImpactFeedbackGenerator.FeedbackStyle = item == .lembut ? .light : (item == .sarkas ? .medium : .heavy)
            UIImpactFeedbackGenerator(style: style).impactOccurred()
            if item == .psycho {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
                    UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
                }
            }
        } label: {
            HStack(spacing: 12) {
                Text(item.emoji).font(.system(size: 46)).lineLimit(1).minimumScaleFactor(0.5).frame(width: 58)
                VStack(alignment: .leading, spacing: 5) {
                    Text("Level \(item.rawValue)" + (item == .psycho ? " / Mode Cepu" : ""))
                        .font(.title3.bold()).fixedSize(horizontal: false, vertical: true)
                    Text(item.subtitle).font(.subheadline).fixedSize(horizontal: false, vertical: true)
                }
                Spacer(minLength: 0)
                Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                    .foregroundStyle(selected ? item.accent : Color.secondary).font(.title2)
            }
            .padding(14).frame(minHeight: 112)
            .background(item.accent.opacity(0.12), in: RoundedRectangle(cornerRadius: 21))
            .overlay(RoundedRectangle(cornerRadius: 21).stroke(selected ? item.accent : .clear, lineWidth: 2))
        }.buttonStyle(.plain)
    }
}

#Preview("Level Kegalakan") {
    LevelSelectorView(model: DayViewModel(example: .psycho))
}
