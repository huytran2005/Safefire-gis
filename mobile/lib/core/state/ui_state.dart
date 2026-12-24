enum UiStatus { initial, loading, success, failure }

class UiState<T> {
  const UiState._(this.status, {this.data, this.errorMessage});

  const UiState.initial() : this._(UiStatus.initial);

  const UiState.loading() : this._(UiStatus.loading);

  const UiState.success(T data) : this._(UiStatus.success, data: data);

  const UiState.failure(String message)
    : this._(UiStatus.failure, errorMessage: message);

  final UiStatus status;
  final T? data;
  final String? errorMessage;

  bool get isInitial => status == UiStatus.initial;
  bool get isLoading => status == UiStatus.loading;
  bool get isSuccess => status == UiStatus.success;
  bool get isFailure => status == UiStatus.failure;
}
